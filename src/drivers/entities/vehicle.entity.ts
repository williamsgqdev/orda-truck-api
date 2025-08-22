import { AbstractEntity } from 'src/common';
import { TruckCategory } from './truck-category.entity';
import { DriverProfile } from './driver-profile.entity';
import { TruckType } from './truck-type.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { LoadType } from './load-type.entity';
import { Insurance } from './insurance.entity';

export enum VehicleStatus {
  pending = 'pending',
  verified = 'verified',
  rejected = 'rejected',
}

@Entity({
  name: 'vehicles',
})
export class Vehicle extends AbstractEntity<Vehicle> {
  @Column({
    type: 'text',
    nullable: false,
  })
  color: string;

  @OneToOne(() => DriverProfile, (driver_profile) => driver_profile.vehicle)
  @JoinColumn({})
  driver_profile: DriverProfile;

  @OneToOne(() => Insurance, (insurance) => insurance.vehicle)
  insurance: Insurance;

  @Column({
    type: 'boolean',
    nullable: true,
  })
  safer_insured: boolean;

  @Column({
    type: 'text',
    nullable: false,
  })
  make: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  model: string;

  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  plate_no: string;

  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  chasis_no: string;

  @ManyToOne(() => LoadType)
  load_type: LoadType;

  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  truck_license_no: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  truck_license_doc: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  road_worthinness_certificate: string;

  @Column({
    type: 'text',
    nullable: false,
  })
  truck_permit: string;

  @ManyToOne(() => TruckCategory)
  truck_category: TruckCategory;

  @ManyToOne(() => TruckType)
  truck_type: TruckType;

  @Column({
    type: 'enum',
    enum: VehicleStatus,
    default: VehicleStatus.pending,
  })
  status: VehicleStatus;
}
