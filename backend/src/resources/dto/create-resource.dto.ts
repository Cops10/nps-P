import { ApiProperty } from '@nestjs/swagger';
import { ResourceType } from '@prisma/client';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateResourceDto {
  @ApiProperty({ description: 'Titre de la ressource' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Description de la ressource', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    enum: ResourceType,
    description: 'Type de ressource (VIDEO, PDF, QUIZ)',
  })
  @IsEnum(ResourceType)
  type: ResourceType;

  @ApiProperty({ description: 'URL ou clé S3 de la ressource' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ description: 'Durée en secondes', required: false })
  @IsInt()
  @Min(0)
  @IsOptional()
  durationSeconds?: number;

  @ApiProperty({ description: 'URL de la miniature', required: false })
  @IsString()
  @IsUrl({ require_tld: false })
  @IsOptional()
  thumbnailUrl?: string;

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
