import { AbstractEntity } from 'src/common';
import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { User } from './user.entity';

@Entity({
  name: 'bank_accounts',
})
export class BankAccount extends AbstractEntity<BankAccount> {
  @Column({
    type: 'text',
    nullable: false,
  })
  account_name: string;

  @Index()
  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  account_number: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  bank_code: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  bank_name: string;

  @OneToOne(() => User, (user) => user.bank_account)
  @JoinColumn()
  user: User;
}
