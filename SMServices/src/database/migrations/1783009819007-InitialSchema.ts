import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1783009819007 implements MigrationInterface {
    name = 'InitialSchema1783009819007'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "analyses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "result" jsonb NOT NULL, "score" smallint, "error_message" text, "transcription_id" uuid, CONSTRAINT "REL_67e06b0348e468dbcf0a413e60" UNIQUE ("transcription_id"), CONSTRAINT "PK_91421900ca225ed9865d016a940" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."transcriptions_type_enum" AS ENUM('SCHEDULING', 'MEETING')`);
        await queryRunner.query(`CREATE TYPE "public"."transcriptions_status_enum" AS ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'ERROR')`);
        await queryRunner.query(`CREATE TABLE "transcriptions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "lead_id" character varying NOT NULL, "type" "public"."transcriptions_type_enum" NOT NULL, "content" text NOT NULL, "original_filename" character varying, "status" "public"."transcriptions_status_enum" NOT NULL DEFAULT 'PENDING', "client_id" uuid, CONSTRAINT "PK_cba8a0264bdf2680c0d93fc7d17" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "clients" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "slug" character varying NOT NULL, "name" character varying NOT NULL, CONSTRAINT "UQ_2a850b0972b11500683fe49b3c4" UNIQUE ("slug"), CONSTRAINT "PK_f1ab7cf3a5714dbc6bb4e1c28a4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."prompts_type_enum" AS ENUM('SCHEDULING', 'MEETING')`);
        await queryRunner.query(`CREATE TABLE "prompts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "type" "public"."prompts_type_enum" NOT NULL, "content" text NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "client_id" uuid, CONSTRAINT "PK_21f33798862975179e40b216a1d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "analyses" ADD CONSTRAINT "FK_67e06b0348e468dbcf0a413e603" FOREIGN KEY ("transcription_id") REFERENCES "transcriptions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "transcriptions" ADD CONSTRAINT "FK_6dc68428c63eec57bb3bf122014" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prompts" ADD CONSTRAINT "FK_b175fd22e6988da9ae18a802f05" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "prompts" DROP CONSTRAINT "FK_b175fd22e6988da9ae18a802f05"`);
        await queryRunner.query(`ALTER TABLE "transcriptions" DROP CONSTRAINT "FK_6dc68428c63eec57bb3bf122014"`);
        await queryRunner.query(`ALTER TABLE "analyses" DROP CONSTRAINT "FK_67e06b0348e468dbcf0a413e603"`);
        await queryRunner.query(`DROP TABLE "prompts"`);
        await queryRunner.query(`DROP TYPE "public"."prompts_type_enum"`);
        await queryRunner.query(`DROP TABLE "clients"`);
        await queryRunner.query(`DROP TABLE "transcriptions"`);
        await queryRunner.query(`DROP TYPE "public"."transcriptions_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."transcriptions_type_enum"`);
        await queryRunner.query(`DROP TABLE "analyses"`);
    }

}
