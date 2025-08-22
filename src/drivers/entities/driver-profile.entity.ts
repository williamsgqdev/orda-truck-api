import { AbstractEntity } from 'src/common';
import { User } from 'src/users/entities';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import { State } from './state.entity';
import { Vehicle } from './vehicle.entity';

export enum DriverStatus {
  pending = 'pending',
  verified = 'verified',
  rejected = 'rejected',
}
@Entity({
  name: 'drivers_profile',
})
export class DriverProfile extends AbstractEntity<DriverProfile> {
  @ManyToOne(() => State)
  state?: State;

  @OneToOne(() => Vehicle, (vehicle) => vehicle.driver_profile)
  vehicle?: Vehicle;

  @Column({
    type: 'int',
    nullable: true,
  })
  years_of_exp?: number;

  @Index()
  @Column({
    type: 'text',
    nullable: true,
    unique: true,
  })
  drivers_license_no?: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  drivers_license_doc?: string;

  @OneToOne(() => User, (user) => user.drive_profile)
  @JoinColumn({})
  user: User;

  @Column({
    type: 'enum',
    enum: DriverStatus,
    nullable: false,
    default: DriverStatus.pending,
  })
  status: DriverStatus;

  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
  })
  share_location: boolean;
}
