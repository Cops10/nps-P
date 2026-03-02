import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';

export class MarkCompletedDto {
  @ApiProperty({ description: 'Score (pour les quiz)', required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  score?: number;
}
