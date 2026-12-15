import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { MAX_PASSWORD_BYTES, Role, RoleName } from '../../common/constants';
import { MaxByteLength } from '../../common/validators/max-byte-length.validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxByteLength(MAX_PASSWORD_BYTES)
  password: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  organization?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phoneNumber?: string | null;

  @IsIn(Object.values(Role))
  role: RoleName;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
