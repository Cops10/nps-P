import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class AddCourseResourceDto {
  @ApiProperty({
    description: 'Identifiant de la ressource à ajouter au parcours',
  })
  @IsString()
  @IsNotEmpty()
  resourceId: string;

  @ApiProperty({
    description: 'Ordre de la ressource dans la formation (0,1,2...)',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  orderIndex: number;

  @ApiProperty({
    description: 'Ressource optionnelle dans le parcours',
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isOptional?: boolean;
}
