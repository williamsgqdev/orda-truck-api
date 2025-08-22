import { AbstractEntity } from 'src/common';
import { User } from 'src/users/entities';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';

@Entity({ name: 'notification_tokens' })
export class NotificationToken extends AbstractEntity<NotificationToken> {
  @Column({
    nullable: false,
    type: 'varchar',
  })
  token: string;

  @OneToOne(() => User, { nullable: false })
  @JoinColumn()
  user: User;
}
