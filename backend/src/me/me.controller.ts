import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { JwtRequestUser } from '../auth/auth.types';
import { MeService } from './me.service';
import { CreateCreatorProfileDto } from './dto/create-creator-profile.dto';
import { UpdateCreatorProfileDto } from './dto/update-creator-profile.dto';
import { CreateUniversityProfileDto } from './dto/create-university-profile.dto';
import { UpdateUniversityProfileDto } from './dto/update-university-profile.dto';
import { UnauthorizedException } from '@nestjs/common';

type AuthedRequest = Request & { user?: JwtRequestUser };

@ApiTags('me')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('me')
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get('creator-profile')
  getCreatorProfile(@Req() req: AuthedRequest) {
    if (!req.user) throw new UnauthorizedException();
    return this.meService.getCreatorProfile(req.user);
  }

  @Post('creator-profile')
  becomeCreator(
    @Req() req: AuthedRequest,
    @Body() body: CreateCreatorProfileDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.meService.becomeCreator(req.user, body);
  }

  @Patch('creator-profile')
  updateCreatorProfile(
    @Req() req: AuthedRequest,
    @Body() body: UpdateCreatorProfileDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.meService.updateCreatorProfile(req.user, body);
  }

  @Get('university-profile')
  getUniversityProfile(@Req() req: AuthedRequest) {
    if (!req.user) throw new UnauthorizedException();
    return this.meService.getUniversityProfile(req.user);
  }

  @Post('university-profile')
  becomeUniversity(
    @Req() req: AuthedRequest,
    @Body() body: CreateUniversityProfileDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.meService.becomeUniversity(req.user, body);
  }

  @Patch('university-profile')
  updateUniversityProfile(
    @Req() req: AuthedRequest,
    @Body() body: UpdateUniversityProfileDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.meService.updateUniversityProfile(req.user, body);
  }
}
