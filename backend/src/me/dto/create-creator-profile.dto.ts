import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateCreatorProfileDto {
  @ApiProperty({ description: 'Nom affiché du créateur' })
  @IsString()
  @IsNotEmpty()
  displayName: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @IsUrl({ require_tld: false })
  avatarUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @IsUrl({ require_tld: false })
  bannerUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @IsUrl({ require_tld: false })
  websiteUrl?: string;
}
