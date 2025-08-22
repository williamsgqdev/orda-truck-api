import { AbstractEntity } from 'src/common';
import {
  LoadSubType,
  LoadType,
  TruckCategory,
  TruckType,
} from 'src/drivers/entities';
import { User } from 'src/users/entities';
import { Column, Entity, JoinTable, ManyToMany, ManyToOne } from 'typeorm';
export enum OrderStatus {
  pending = 'pending',
  accepted = 'accepted',
  canceled = 'canceled',
  head_to_pickup = 'head_to_pickup',
  arrive_at_pickup = 'arrive_at_pickup',
  ongoing_trip = 'ongoing_trip',
  arrive_at_dropoff = 'arrive_at_dropoff',
  complete = 'complete',
}
export enum PaymentOption {
  cash = 'cash',
  wallet = 'wallet',
}

@Entity({
  name: 'orders',
})
export class Order extends AbstractEntity<Order> {
  @Column({
    type: 'jsonb',
    nullable: false,
  })
  pick_up: {
    lng: number;
    lat: number;
    address: string;
  };

  @Column({
    type: 'jsonb',
    nullable: false,
  })
  drop_off: {
    lng: number;
    lat: number;
    address: string;
  };

  @Column({ type: 'text', nullable: true })
  receiver_name: string;

  @Column({ type: 'text', nullable: true })
  receiver_phone_number: string;

  @Column({ type: 'text', nullable: true })
  receiver_email: string;

  @Column({ type: 'boolean', nullable: false })
  is_receiver: boolean;

  @ManyToOne(() => User, { nullable: false })
  user: User;

  @ManyToOne(() => LoadType, { nullable: false, eager: true })
  load_type: LoadType;

  @ManyToMany(() => LoadSubType, { eager: true })
  @JoinTable()
  load_sub_types: LoadSubType[];

  @Column('text', { nullable: true, array: true })
  images: string[];

  @ManyToOne(() => TruckCategory, { nullable: false })
  truck_category: TruckCategory;

  @ManyToOne(() => TruckType, { nullable: false })
  truck_type: TruckType;

  @Column({
    type: 'enum',
    enum: PaymentOption,
    nullable: false,
  })
  payment_option: PaymentOption;

  @Column({
    type: 'bigint',
    nullable: false,
    transformer: {
      from(value: string): number {
        return Number(value);
      },
      to(value: number): string {
        return value.toString();
      },
    },
  })
  amount: number;

  @Column({
    type: 'boolean',
    default: false,
    nullable: false,
  })
  package_protection: boolean;

  @Column({
    type: 'bigint',
    nullable: false,
    transformer: {
      from(value: string): number {
        return Number(value);
      },
      to(value: number): string {
        return value.toString();
      },
    },
  })
  package_worth: number;

  @Column({
    type: 'bigint',
    nullable: false,
    default: 0,
    transformer: {
      from(value: string): number {
        return Number(value);
      },
      to(value: number): string {
        return value.toString();
      },
    },
  })
  package_protection_fee: number;

  @ManyToOne(() => User, { nullable: true })
  driver: User;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.pending,
  })
  status: OrderStatus;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  route_details: {
    distanceMeters: number;
    duration: string;
    polyline: {
      encodedPolyline: string;
    };
  };
}
