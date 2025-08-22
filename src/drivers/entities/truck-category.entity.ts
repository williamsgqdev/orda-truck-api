import { AbstractEntity } from 'src/common';
import { Column, Entity, Index } from 'typeorm';

@Entity('truck_categories')
export class TruckCategory extends AbstractEntity<TruckCategory> {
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

  @Column({
    type: 'text',
    nullable: true,
  })
  description?: string;
}
