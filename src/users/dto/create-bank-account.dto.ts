import { IsNotEmpty, IsNumberString, Length } from 'class-validator';

export class CreateBankAccount {
  @IsNotEmpty()
  @IsNumberString()
  bank_code: string;

  @IsNumberString()
  @Length(10, 10)
  account_number: string;
}
