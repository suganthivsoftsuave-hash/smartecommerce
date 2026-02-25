import { MigrationInterface, QueryRunner } from "typeorm";

export class AlignProductTableWithEntity1700000002000
  implements MigrationInterface
{
  name = "AlignProductTableWithEntity1700000002000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE product
      ADD COLUMN dynamicPrice DECIMAL(10,2) NULL,
      ADD COLUMN image VARCHAR(500) NULL
    `);

    await queryRunner.query(`
      UPDATE product
      SET dynamicPrice = basePrice
      WHERE dynamicPrice IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE product
      DROP COLUMN dynamicPrice,
      DROP COLUMN image
    `);
  }
}
