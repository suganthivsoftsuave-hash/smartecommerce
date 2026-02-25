import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProfileImageAndFavorites1700000004000
  implements MigrationInterface
{
  name = "AddProfileImageAndFavorites1700000004000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN profileImage VARCHAR(500) NULL
    `);

    await queryRunner.query(`
      CREATE TABLE favorites (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        productId INT NOT NULL,
        UNIQUE KEY UQ_favorite_user_product (userId, productId),
        CONSTRAINT FK_favorite_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT FK_favorite_product FOREIGN KEY (productId) REFERENCES product(id) ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE favorites`);
    await queryRunner.query(`ALTER TABLE users DROP COLUMN profileImage`);
  }
}
