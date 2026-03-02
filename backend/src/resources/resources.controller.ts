import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ResourcesService } from './resources.service';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import type { JwtRequestUser } from '../auth/auth.types';

type AuthedRequest = Request & { user?: JwtRequestUser };

@ApiTags('resources')
@ApiBearerAuth()
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  create(@Req() req: AuthedRequest, @Body() body: CreateResourceDto) {
    if (!req.user) throw new UnauthorizedException();
    return this.resourcesService.create(req.user, body);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  findMy(@Req() req: AuthedRequest) {
    if (!req.user) throw new UnauthorizedException();
    return this.resourcesService.findMyResources(req.user);
  }

  @Get()
  findAll() {
    return this.resourcesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.resourcesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  update(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: UpdateResourceDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.resourcesService.update(req.user, id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  async remove(@Req() req: AuthedRequest, @Param('id') id: string) {
    if (!req.user) throw new UnauthorizedException();
    await this.resourcesService.remove(req.user, id);
    return { success: true };
  }
}
