import { AbstractEntity } from 'src/common';
import { TruckCategory } from './truck-category.entity';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity('truck_types')
export class TruckType extends AbstractEntity<TruckType> {
  @Column({
    type: 'text',
    nullable: false,
  })
  name: string;

  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  slug: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  image?: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  description?: string;

  @ManyToOne(() => TruckCategory)
  category: TruckCategory;
}
