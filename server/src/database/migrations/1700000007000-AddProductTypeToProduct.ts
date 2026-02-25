import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProductTypeToProduct1700000007000
  implements MigrationInterface
{
  name = "AddProductTypeToProduct1700000007000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE product
      ADD COLUMN productType VARCHAR(255) NOT NULL DEFAULT 'general'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE product
      DROP COLUMN productType
    `);
  }
}
