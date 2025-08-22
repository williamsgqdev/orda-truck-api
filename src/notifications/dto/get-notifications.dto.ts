import { IsEnum, IsOptional } from 'class-validator';
import { PaginationOptionDto } from 'src/common';

export class GetNotificationsDto extends PaginationOptionDto {
  @IsOptional()
  @IsEnum(['true', 'false'])
  read?: 'true' | 'false';
}
