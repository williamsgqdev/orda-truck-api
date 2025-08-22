import { ArrayMinSize, IsArray, IsUUID } from 'class-validator';

export class UpdateReadDto {
  @IsUUID('all', { each: true })
  @ArrayMinSize(1)
  @IsArray()
  notification_ids: string[];
}
