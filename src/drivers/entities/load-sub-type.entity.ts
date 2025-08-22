import { AbstractEntity } from 'src/common';
import { Column, Entity, ManyToOne } from 'typeorm';
import { LoadType } from './load-type.entity';

@Entity({
  name: 'load_sub_types',
})
export class LoadSubType extends AbstractEntity<LoadSubType> {
  @Column({
    type: 'text',
    nullable: true,
  })
  name: string;

  @Column({
    type: 'text',
    nullable: true,
    unique: true,
  })
  slug: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description: string;

  @ManyToOne(() => LoadType)
  category: LoadType;
}
