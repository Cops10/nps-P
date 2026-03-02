import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

class ReorderCourseResourceItemDto {
  @ApiProperty({ description: 'Identifiant de la ressource' })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4')
  resourceId: string;

  @ApiProperty({ description: 'Nouvel index', minimum: 0 })
  @IsInt()
  @Min(0)
  orderIndex: number;
}

export class ReorderCourseResourcesDto {
  @ApiProperty({ type: [ReorderCourseResourceItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReorderCourseResourceItemDto)
  items: ReorderCourseResourceItemDto[];
}
