import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropUnusedBoards1795327109184 implements MigrationInterface {
  name = 'DropUnusedBoards1795327109184';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "notices" DROP CONSTRAINT "FK_975d93cdae00324d13838bf3e57"`,
    );
    await queryRunner.query(`ALTER TABLE "notices" DROP COLUMN "boardId"`);
    await queryRunner.query(`DROP TABLE "boards"`);
    await queryRunner.query(`DROP TYPE "public"."boards_type_enum"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."boards_type_enum" AS ENUM('NOTICE', 'FAQ', 'FREE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "boards" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying(200) NOT NULL, "description" text, "type" "public"."boards_type_enum" NOT NULL DEFAULT 'NOTICE', "isActive" boolean NOT NULL DEFAULT true, "sortOrder" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_606923b0b068ef262dfdcd18f44" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `INSERT INTO "boards" ("title", "description", "type") VALUES ('공지사항', '공지사항 게시판', 'NOTICE')`,
    );
    await queryRunner.query(`ALTER TABLE "notices" ADD "boardId" uuid`);
    await queryRunner.query(
      `UPDATE "notices" SET "boardId" = (SELECT "id" FROM "boards" LIMIT 1)`,
    );
    await queryRunner.query(
      `ALTER TABLE "notices" ALTER COLUMN "boardId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "notices" ADD CONSTRAINT "FK_975d93cdae00324d13838bf3e57" FOREIGN KEY ("boardId") REFERENCES "boards"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
