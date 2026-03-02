import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateEnrollmentDto {
  @ApiProperty({ description: 'ID du cours' })
  @IsUUID()
  @IsNotEmpty()
  courseId: string;
}
