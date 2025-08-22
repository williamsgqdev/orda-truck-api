import { AbstractEntity } from 'src/common';
import { Column, Entity, Index } from 'typeorm';

@Entity('states')
export class State extends AbstractEntity<State> {
  @Column({
    type: 'text',
    nullable: false,
  })
  name: string;

  @Index()
  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  slug: string;
}
