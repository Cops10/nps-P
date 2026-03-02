import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Request } from 'express';
import type { JwtRequestUser } from '../auth/auth.types';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { MarkCompletedDto } from './dto/mark-completed.dto';
import { UnauthorizedException } from '@nestjs/common';

type AuthedRequest = Request & { user?: JwtRequestUser };

@ApiTags('enrollments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Get()
  findMy(@Req() req: AuthedRequest) {
    if (!req.user) throw new UnauthorizedException();
    return this.enrollmentsService.findMyEnrollments(req.user);
  }

  @Post()
  enroll(@Req() req: AuthedRequest, @Body() body: CreateEnrollmentDto) {
    if (!req.user) throw new UnauthorizedException();
    return this.enrollmentsService.enroll(req.user, body.courseId);
  }

  @Get(':id')
  getDetail(@Req() req: AuthedRequest, @Param('id') id: string) {
    if (!req.user) throw new UnauthorizedException();
    return this.enrollmentsService.getEnrollmentDetail(req.user, id);
  }

  @Post(':id/resources/:courseResourceId/complete')
  markCompleted(
    @Req() req: AuthedRequest,
    @Param('id') enrollmentId: string,
    @Param('courseResourceId') courseResourceId: string,
    @Body() body: MarkCompletedDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.enrollmentsService.markResourceCompleted(
      req.user,
      enrollmentId,
      courseResourceId,
      body.score,
    );
  }
}
