import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1700000000000
  implements MigrationInterface
{
  name = "Init1700000000000";

  public async up(
    queryRunner: QueryRunner
  ): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE product (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        imageUrl VARCHAR(500),
        basePrice DECIMAL(10,2),
        stock INT
      )
    `);
  }

  public async down(
    queryRunner: QueryRunner
  ): Promise<void> {
    await queryRunner.query(
      `DROP TABLE product`
    );
  }
}
