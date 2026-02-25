import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymentMethod } from "../payments/dto/checkout.dto";
import { OrderStatus } from "./enums/order-status.enum";

@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  totalAmount: number;

  @Column({
    type: "enum",
    enum: PaymentMethod,
  })
  paymentMethod: PaymentMethod;

  @Column({
    type: "enum",
    enum: OrderStatus,
    default: OrderStatus.PLACED,
  })
  status: OrderStatus;

  @Column({ type: "varchar", length: 500, nullable: true })
  address?: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  paymentReference?: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
