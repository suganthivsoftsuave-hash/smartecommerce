import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProductGalleryAndReviewMultiplicity1700000008000
  implements MigrationInterface
{
  name = "AddProductGalleryAndReviewMultiplicity1700000008000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasImageGallery = await queryRunner.hasColumn("product", "imageGallery");
    if (!hasImageGallery) {
      await queryRunner.query(`
        ALTER TABLE product
        ADD COLUMN imageGallery LONGTEXT NULL
      `);
    }

    const hasReviewUniqueIndex = await this.indexExists(
      queryRunner,
      "product_reviews",
      "UQ_product_review_user_product",
    );
    if (hasReviewUniqueIndex) {
      const fks = await this.getReviewForeignKeys(queryRunner);
      for (const fk of fks) {
        await queryRunner.query(`
          ALTER TABLE product_reviews
          DROP FOREIGN KEY ${fk}
        `);
      }

      const hasUserIndex = await this.columnHasAnyIndex(
        queryRunner,
        "product_reviews",
        "userId",
      );
      if (!hasUserIndex) {
        await queryRunner.query(`
          CREATE INDEX IDX_product_reviews_userId ON product_reviews(userId)
        `);
      }

      const hasProductIndex = await this.columnHasAnyIndex(
        queryRunner,
        "product_reviews",
        "productId",
      );
      if (!hasProductIndex) {
        await queryRunner.query(`
          CREATE INDEX IDX_product_reviews_productId ON product_reviews(productId)
        `);
      }

      await queryRunner.query(`
        ALTER TABLE product_reviews
        DROP INDEX UQ_product_review_user_product
      `);

      await queryRunner.query(`
        ALTER TABLE product_reviews
        ADD CONSTRAINT FK_review_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      `);
      await queryRunner.query(`
        ALTER TABLE product_reviews
        ADD CONSTRAINT FK_review_product FOREIGN KEY (productId) REFERENCES product(id) ON DELETE CASCADE
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasReviewUniqueIndex = await this.indexExists(
      queryRunner,
      "product_reviews",
      "UQ_product_review_user_product",
    );
    if (!hasReviewUniqueIndex) {
      const fks = await this.getReviewForeignKeys(queryRunner);
      for (const fk of fks) {
        await queryRunner.query(`
          ALTER TABLE product_reviews
          DROP FOREIGN KEY ${fk}
        `);
      }

      await queryRunner.query(`
        ALTER TABLE product_reviews
        ADD UNIQUE INDEX UQ_product_review_user_product (userId, productId)
      `);

      await queryRunner.query(`
        ALTER TABLE product_reviews
        ADD CONSTRAINT FK_review_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      `);
      await queryRunner.query(`
        ALTER TABLE product_reviews
        ADD CONSTRAINT FK_review_product FOREIGN KEY (productId) REFERENCES product(id) ON DELETE CASCADE
      `);
    }

    const hasImageGallery = await queryRunner.hasColumn("product", "imageGallery");
    if (hasImageGallery) {
      await queryRunner.query(`
        ALTER TABLE product
        DROP COLUMN imageGallery
      `);
    }
  }

  private async indexExists(
    queryRunner: QueryRunner,
    tableName: string,
    indexName: string,
  ): Promise<boolean> {
    const rows = await queryRunner.query(
      `
        SELECT 1
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
          AND INDEX_NAME = ?
        LIMIT 1
      `,
      [tableName, indexName],
    );

    return rows.length > 0;
  }

  private async columnHasAnyIndex(
    queryRunner: QueryRunner,
    tableName: string,
    columnName: string,
  ): Promise<boolean> {
    const rows = await queryRunner.query(
      `
        SELECT 1
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
          AND COLUMN_NAME = ?
        LIMIT 1
      `,
      [tableName, columnName],
    );

    return rows.length > 0;
  }

  private async getReviewForeignKeys(queryRunner: QueryRunner): Promise<string[]> {
    const rows = await queryRunner.query(
      `
        SELECT DISTINCT CONSTRAINT_NAME as constraintName
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'product_reviews'
          AND REFERENCED_TABLE_NAME IS NOT NULL
          AND COLUMN_NAME IN ('userId', 'productId')
      `,
    );

    return rows.map((row: { constraintName: string }) => row.constraintName);
  }
}
