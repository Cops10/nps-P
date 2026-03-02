import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDomainDto {
  @ApiProperty({ description: 'Slug unique du domaine (ex: anglais-toeic)' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ description: 'Nom lisible du domaine (ex: Anglais / TOEIC)' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Description du domaine', required: false })
  @IsString()
  @IsOptional()
  description?: string;
}
