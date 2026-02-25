import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCartItemsTable1700000003000 implements MigrationInterface {
  name = "CreateCartItemsTable1700000003000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE cart_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        productId INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        UNIQUE KEY UQ_cart_user_product (userId, productId),
        CONSTRAINT FK_cart_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT FK_cart_product FOREIGN KEY (productId) REFERENCES product(id) ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE cart_items`);
  }
}
