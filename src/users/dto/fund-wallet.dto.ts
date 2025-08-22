import { IsNumber, IsPositive, Min } from 'class-validator';

export class FundWalletDto {
  @IsNumber()
  @IsPositive()
  @Min(1000)
  amount: number;
}
