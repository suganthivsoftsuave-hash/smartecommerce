import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from "typeorm";

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: "general" })
  productType: string;

  @Column("decimal")
  basePrice: number;

  @Column("decimal", { nullable: true })
  dynamicPrice: number;

  @Column()
  stock: number;

  @Column({ type: "varchar", length: 1024, nullable: true })
  image: string | null;

  @Column({ type: "longtext", nullable: true })
  imageGallery: string | null;
}
