import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsNumber,
  IsOptional,
  ValidateIf,
} from 'class-validator';

export class PaginationOptionDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page must be a number' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Limit must be a number' })
  limit?: number = 10;

  @ValidateIf((o) => o.endDate !== undefined)
  @IsDate()
  @Transform(({ value }) => new Date(value))
  startDate?: Date;

  @ValidateIf((o) => o.startDate !== undefined)
  @IsDate()
  @Transform(({ obj }) => {
    const endDate = obj.endDate ? new Date(obj.endDate) : new Date();
    endDate.setHours(23, 59, 59, 999);
    return endDate;
  })
  endDate?: Date;
}

export class PageMetaDto {
  readonly page: number;
  readonly limit: number;
  readonly itemCount: number;
  readonly pageCount: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;

  constructor(
    options: Pick<PaginationOptionDto, 'page' | 'limit'>,
    itemCount: number,
  ) {
    this.page = options.page;
    this.limit = options.limit;
    this.itemCount = itemCount;
    this.pageCount = Math.ceil(this.itemCount / this.limit);
    this.hasPreviousPage = this.page > 1;
    this.hasNextPage = this.page < this.pageCount;
  }
}

export class PageDto<T> {
  @IsArray()
  readonly data: T[];

  readonly meta: PageMetaDto;

  constructor(
    data: T[],
    options: Pick<PaginationOptionDto, 'page' | 'limit'>,
    itemCount: number,
  ) {
    this.data = data;
    this.meta = new PageMetaDto(options, itemCount);
  }
}
