import { AbstractEntity } from 'src/common';
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { Wallet } from './wallet.entity';
import { Transaction } from './transaction.entity';
import { Order } from 'src/orders/entities/order.entity';

export enum CommitmentStatus {
  pending = 'pending',
  canceled = 'canceled',
  success = 'success',
}

@Entity({
  name: 'commitments',
})
export class Commitment extends AbstractEntity<Commitment> {
  @Column({
    type: 'bigint',
    nullable: false,
    transformer: {
      from(value: string): number {
        return Number(value);
      },
      to(value: number): string {
        return value.toString();
      },
    },
  })
  amount: number;

  @ManyToOne(() => Wallet, { nullable: true })
  receiver: Wallet;

  @ManyToOne(() => Wallet, { nullable: false })
  sender: Wallet;

  @OneToOne(() => Transaction, { nullable: true })
  @JoinColumn()
  transaction: Transaction;

  @OneToOne(() => Order, { nullable: true })
  @JoinColumn()
  order: Order;

  @Column({
    type: 'enum',
    enum: CommitmentStatus,
    nullable: false,
    default: CommitmentStatus.pending,
  })
  status: CommitmentStatus;
}
