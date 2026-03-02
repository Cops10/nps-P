import { ApiProperty } from '@nestjs/swagger';
import { CourseType } from '@prisma/client';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateCourseDto {
  @ApiProperty({ description: 'Slug unique du cours/formation' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ description: 'Titre de la formation' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Description de la formation', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    enum: CourseType,
    description: 'Type de formation (PAID_CREATOR / FREE_UNIVERSITY)',
  })
  @IsEnum(CourseType)
  type: CourseType;

  @ApiProperty({ description: 'Prix en centimes (si payant)', required: false })
  @IsInt()
  @Min(0)
  @IsOptional()
  priceCents?: number;

  @ApiProperty({
    description: 'Code devise (ex: EUR)',
    required: false,
    default: 'EUR',
  })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({
    description: 'Publication de la formation',
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  @ApiProperty({
    description: 'Identifiants de domaines associés',
    type: [String],
    required: false,
  })
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  @IsOptional()
  domainIds?: string[];
}
