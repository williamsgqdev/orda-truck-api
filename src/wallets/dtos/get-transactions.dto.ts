import { PaginationOptionDto } from 'src/common';
import {
  TransactionCategory,
  TransactionStatus,
  TransactionType,
} from '../entities';
import { IsEnum, IsOptional } from 'class-validator';

export class GetTransactionsDto extends PaginationOptionDto {
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @IsOptional()
  @IsEnum(TransactionCategory)
  category: TransactionCategory;
}
