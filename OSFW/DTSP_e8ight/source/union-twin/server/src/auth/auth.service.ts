import { createHash, randomBytes } from 'crypto';

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { LessThan, Repository } from 'typeorm';

import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RequestAccountDeletionDto } from './dto/request-account-deletion.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { Session } from './entities/session.entity';
import { BCRYPT_SALT_ROUNDS, Role } from '../common/constants';
import { isUniqueViolation } from '../common/utils/database';
import { User } from '../users/entities/user.entity';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_RENEW_BELOW_MS = 6 * 24 * 60 * 60 * 1000;

const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  randomBytes(32).toString('hex'),
  BCRYPT_SALT_ROUNDS,
);

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Session)
    private sessionsRepository: Repository<Session>,
  ) {}

  async register(dto: RegisterDto) {
    const hashedPassword = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

    try {
      const user = this.usersRepository.create({
        email: dto.email,
        password: hashedPassword,
        name: dto.name,
        organization: dto.organization ?? null,
        phoneNumber: dto.phoneNumber ?? null,
        isActive: false,
      });
      await this.usersRepository.save(user);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException({
          errorCode: 'EMAIL_ALREADY_REGISTERED',
          message: 'Email already registered',
        });
      }
      throw err;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findOne({
      where: { email: dto.email },
      select: {
        id: true,
        password: true,
        isActive: true,
        deactivatedAt: true,
        deletionRequestedAt: true,
      },
    });

    const passwordMatch = await bcrypt.compare(
      dto.password,
      user?.password ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !passwordMatch) {
      throw new UnauthorizedException({
        errorCode: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
      });
    }

    if (!user.isActive) {
      if (user.deletionRequestedAt) {
        throw new UnauthorizedException({
          errorCode: 'ACCOUNT_DELETION_REQUESTED',
          message: 'Account deletion has been requested',
        });
      }
      if (!user.deactivatedAt) {
        throw new UnauthorizedException({
          errorCode: 'ACCOUNT_PENDING_APPROVAL',
          message: 'Account is waiting for administrator approval',
        });
      }
      throw new UnauthorizedException({
        errorCode: 'ACCOUNT_DEACTIVATED',
        message: 'Account is deactivated',
      });
    }

    return this.createSession(user.id);
  }

  async validateSession(token: string | undefined) {
    const session = token
      ? await this.sessionsRepository.findOne({
          where: { tokenHash: hashToken(token) },
          relations: { user: true },
        })
      : null;

    const now = Date.now();
    if (!session || session.expiresAt.getTime() <= now) {
      throw new UnauthorizedException({
        errorCode: 'INVALID_SESSION',
        message: 'Invalid or expired session',
      });
    }

    if (!session.user.isActive) {
      throw new UnauthorizedException({
        errorCode: 'ACCOUNT_DEACTIVATED',
        message: 'Account is deactivated',
      });
    }

    if (session.expiresAt.getTime() - now < SESSION_RENEW_BELOW_MS) {
      await this.sessionsRepository.update(
        { id: session.id },
        { expiresAt: new Date(now + SESSION_TTL_MS) },
      );
    }

    return {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
    };
  }

  async logout(userId: string) {
    await this.sessionsRepository.delete({ userId });
  }

  async getProfile(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  async updateProfile(userId: string, dto: UpdateMeDto) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });
    if (!user) throw new UnauthorizedException();

    Object.assign(user, dto);
    return this.usersRepository.save(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException({
        errorCode: 'SAME_AS_CURRENT_PASSWORD',
        message: 'New password must differ from the current one',
      });
    }

    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: ['id', 'password'],
    });
    if (!user) throw new UnauthorizedException();

    const passwordMatch = await bcrypt.compare(
      dto.currentPassword,
      user.password,
    );
    if (!passwordMatch) {
      throw new BadRequestException({
        errorCode: 'INVALID_CURRENT_PASSWORD',
        message: 'Current password is incorrect',
      });
    }

    const hashedPassword = await bcrypt.hash(
      dto.newPassword,
      BCRYPT_SALT_ROUNDS,
    );

    await this.logout(userId);
    await this.usersRepository.update(
      { id: userId },
      { password: hashedPassword },
    );
  }

  async requestAccountDeletion(userId: string, dto: RequestAccountDeletionDto) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: { id: true, password: true, role: true },
    });
    if (!user) throw new UnauthorizedException();

    if (user.role === Role.ADMIN) {
      throw new ForbiddenException({
        errorCode: 'ADMIN_CANNOT_REQUEST_DELETION',
        message: 'Admin accounts cannot request deletion',
      });
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatch) {
      throw new BadRequestException({
        errorCode: 'INVALID_CURRENT_PASSWORD',
        message: 'Current password is incorrect',
      });
    }

    const now = new Date();
    await this.logout(userId);
    await this.usersRepository.update(
      { id: userId },
      { isActive: false, deactivatedAt: now, deletionRequestedAt: now },
    );
  }

  private async createSession(userId: string) {
    await this.sessionsRepository.delete({
      userId,
      expiresAt: LessThan(new Date()),
    });

    const sessionToken = randomBytes(48).toString('base64url');

    await this.sessionsRepository.save(
      this.sessionsRepository.create({
        tokenHash: hashToken(sessionToken),
        userId,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      }),
    );

    return { sessionToken };
  }
}
