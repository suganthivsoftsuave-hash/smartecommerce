import { MigrationInterface, QueryRunner } from "typeorm";

export class UserDetailsReviewsTracking1700000006000
  implements MigrationInterface
{
  name = "UserDetailsReviewsTracking1700000006000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE user_details (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL UNIQUE,
        phone VARCHAR(255) NULL,
        addressLine1 VARCHAR(255) NULL,
        addressLine2 VARCHAR(255) NULL,
        city VARCHAR(255) NULL,
        state VARCHAR(255) NULL,
        country VARCHAR(255) NULL,
        postalCode VARCHAR(255) NULL,
        CONSTRAINT FK_user_detail_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE product_reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        productId INT NOT NULL,
        rating INT NOT NULL,
        comment TEXT NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY UQ_product_review_user_product (userId, productId),
        CONSTRAINT FK_review_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT FK_review_product FOREIGN KEY (productId) REFERENCES product(id) ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE order_tracking (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orderId INT NOT NULL,
        status ENUM('placed','confirmed','shipped','delivered','cancelled') NOT NULL,
        location VARCHAR(255) NULL,
        message VARCHAR(255) NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT FK_tracking_order FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE order_tracking`);
    await queryRunner.query(`DROP TABLE product_reviews`);
    await queryRunner.query(`DROP TABLE user_details`);
  }
}
