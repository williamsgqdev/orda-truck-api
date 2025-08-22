import { AbstractEntity } from 'src/common';
import { Column, Entity } from 'typeorm';

@Entity({
  name: 'load_types',
})
export class LoadType extends AbstractEntity<LoadType> {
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
}
