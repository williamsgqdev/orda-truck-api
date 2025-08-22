import { AbstractEntity } from 'src/common';
import { Wallet } from './wallet.entity';
import { Column, Entity, Index, ManyToOne } from 'typeorm';

export enum TransactionType {
  credit = 'credit',
  debit = 'debit',
}

export enum TransactionStatus {
  pending = 'pending',
  failed = 'failed',
  success = 'success',
}

export enum TransactionCategory {
  funding = 'funding',
  order = 'order',
  withdrawal = 'withdrawal',
  order_charges = 'order_charges',
  protection_pacakge_charges = 'protection_pacakge_charges',
  reversal = 'reversal',
}
@Entity({
  name: 'transactions',
})
export class Transaction extends AbstractEntity<Transaction> {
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
  pre_balance: number;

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
  post_balance: number;

  @ManyToOne(() => Wallet, { nullable: false })
  wallet: Wallet;

  @Index()
  @Column({
    type: 'text',
    nullable: true,
    unique: true,
  })
  ext_ref?: string;

  @Index()
  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  ref: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  description: string;

  @Column({
    type: 'enum',
    enum: TransactionType,
    nullable: false,
  })
  type: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    nullable: false,
  })
  status: TransactionStatus;

  @Column({
    type: 'enum',
    enum: TransactionCategory,
    nullable: false,
  })
  category: TransactionCategory;
}
