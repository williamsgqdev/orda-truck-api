import { AbstractEntity } from 'src/common';
import { User } from 'src/users/entities';
import { Column, Entity, OneToOne } from 'typeorm';

export enum Currency {
  NGN = 'NGN',
}
export enum Denomination {
  kobo = 'kobo',
}
@Entity('wallets')
export class Wallet extends AbstractEntity<Wallet> {
  @Column({
    type: 'bigint',
    default: 0,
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
  balance: number;

  @OneToOne(() => User, (user) => user.wallet, { nullable: false })
  user: User;

  @Column({
    type: 'enum',
    enum: Currency,
    default: Currency.NGN,
    nullable: false,
  })
  currency: Currency;

  @Column({
    type: 'enum',
    enum: Denomination,
    default: Denomination.kobo,
    nullable: false,
  })
  denomination: Denomination;
}
