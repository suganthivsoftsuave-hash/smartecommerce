import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";
import { OrderStatus } from "./enums/order-status.enum";

@Entity("order_tracking")
export class OrderTracking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orderId: number;

  @Column({
    type: "enum",
    enum: OrderStatus,
  })
  status: OrderStatus;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}
