import { AbstractEntity } from 'src/common';
import { User } from 'src/users/entities';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity({
  name: 'notifications',
})
export class Notification extends AbstractEntity<Notification> {
  @Column({
    type: 'text',
    nullable: false,
  })
  title: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  body: string;

  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
  })
  is_read: boolean;

  @ManyToOne(() => User, { nullable: false })
  user: User;
}
