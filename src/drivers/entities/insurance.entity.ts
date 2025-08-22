import { AbstractEntity } from 'src/common';
import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { Vehicle } from './vehicle.entity';

export enum InsuranceStatus {
  pending = 'pending',
  verified = 'verified',
  rejected = 'rejected',
}

@Entity('insurances')
export class Insurance extends AbstractEntity<Insurance> {
  @Index()
  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  policy_number: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  provider_name: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  package_name: string;

  @Column({
    type: 'enum',
    enum: InsuranceStatus,
    nullable: false,
    default: InsuranceStatus.pending,
  })
  status: InsuranceStatus;

  @OneToOne(() => Vehicle, (vehicle) => vehicle.insurance)
  @JoinColumn({})
  vehicle: Vehicle;
}
