import { AbstractEntity } from 'src/common';
import { DriverProfile } from 'src/drivers/entities';
import { Wallet } from 'src/wallets/entities';
import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { BankAccount } from './bank_account.entity';

export enum Role {
  user = 'user',
  driver = 'driver',
}
export enum AuthentiationType {
  local = 'local',
  google = 'google',
}

export enum OtpUsecase {
  email_verification = 'email_verification',
  reset_password = 'reset_password',
}

export enum IDType {
  nin = 'nin',
  voters_card = 'voters_card',
}

export enum IdVerificationStatus {
  not_started = 'not_started',
  pending = 'pending',
  verified = 'verified',
  rejected = 'rejected',
}

@Entity({
  name: 'users',
})
export class User extends AbstractEntity<User> {
  @Column({
    type: 'text',
    nullable: true,
  })
  first_name?: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  last_name?: string;

  @Index()
  @Column({
    type: 'text',
    nullable: false,
    unique: true,
  })
  email: string;

  @Index()
  @Column({
    type: 'text',
    nullable: true,
    unique: true,
  })
  phone_number?: string;

  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
  })
  email_verified: boolean;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
  })
  active: boolean;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  password?: string;

  @Column({
    type: 'enum',
    enum: AuthentiationType,
    nullable: false,
  })
  authentication_type: AuthentiationType;

  @Column({
    type: 'enum',
    enum: Role,
    nullable: false,
  })
  role: Role;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  otp_properties?: {
    otp: string;
    expiresAt: Date;
    beginsAt: Date;
    useCase: OtpUsecase;
  };

  @Column({
    type: 'text',
    nullable: true,
  })
  rt_token?: string;

  @OneToOne(() => Wallet, (wallet) => wallet.user, {
    cascade: ['soft-remove'],
    eager: true,
  })
  @JoinColumn()
  wallet: Wallet;

  @OneToOne(() => DriverProfile, (drive_profile) => drive_profile.user)
  drive_profile: DriverProfile;

  @Column({
    type: 'enum',
    enum: IDType,
    nullable: true,
  })
  id_type?: IDType;

  @Column({
    type: 'text',
    nullable: true,
    unique: true,
  })
  id_no?: string;

  @Column({
    type: 'enum',
    enum: IdVerificationStatus,
    nullable: false,
    default: IdVerificationStatus.not_started,
  })
  id_verification_status: IdVerificationStatus;

  @Column({
    type: 'date',
    nullable: true,
  })
  dob: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  id_doc?: string;

  @OneToOne(() => BankAccount, (bank_account) => bank_account.user, {
    nullable: true,
  })
  bank_account: BankAccount;

  @Column({
    nullable: true,
    type: 'boolean',
  })
  terms_n_condition: boolean;

  @Column({
    nullable: true,
  })
  photo?: string;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
  })
  allow_push_notification: boolean;
}
