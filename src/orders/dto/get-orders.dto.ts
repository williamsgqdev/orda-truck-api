import { PaginationOptionDto } from 'src/common';
import { OrderStatus } from '../entities';
import { IsEnum, IsOptional } from 'class-validator';

export class GetOrdersDto extends PaginationOptionDto {
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}
