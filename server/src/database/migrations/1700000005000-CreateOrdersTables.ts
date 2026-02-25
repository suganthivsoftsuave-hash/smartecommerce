import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrdersTables1700000005000 implements MigrationInterface {
  name = "CreateOrdersTables1700000005000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        totalAmount DECIMAL(10,2) NOT NULL,
        paymentMethod ENUM('card','upi','net_banking','cod','wallet') NOT NULL,
        status ENUM('placed','confirmed','shipped','delivered','cancelled') NOT NULL DEFAULT 'placed',
        address VARCHAR(500) NULL,
        paymentReference VARCHAR(255) NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT FK_order_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orderId INT NOT NULL,
        productId INT NOT NULL,
        productName VARCHAR(255) NOT NULL,
        unitPrice DECIMAL(10,2) NOT NULL,
        quantity INT NOT NULL,
        lineTotal DECIMAL(10,2) NOT NULL,
        CONSTRAINT FK_order_item_order FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
        CONSTRAINT FK_order_item_product FOREIGN KEY (productId) REFERENCES product(id) ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE order_items`);
    await queryRunner.query(`DROP TABLE orders`);
  }
}
