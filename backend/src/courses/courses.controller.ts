import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AddCourseResourceDto } from './dto/add-course-resource.dto';
import { ReorderCourseResourcesDto } from './dto/reorder-course-resources.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import type { JwtRequestUser } from '../auth/auth.types';
import { UnauthorizedException } from '@nestjs/common';

type AuthedRequest = Request & { user?: JwtRequestUser };

@ApiTags('courses')
@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // Création/édition réservée créateurs, universités, admin

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  create(@Req() req: AuthedRequest, @Body() body: CreateCourseDto) {
    if (!req.user) throw new UnauthorizedException();
    return this.coursesService.create(req.user, body);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  update(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: UpdateCourseDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.coursesService.update(req.user, id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  async remove(@Req() req: AuthedRequest, @Param('id') id: string) {
    if (!req.user) throw new UnauthorizedException();
    await this.coursesService.remove(req.user, id);
    return { success: true };
  }

  // Gestion du parcours (ordre des ressources)

  @Post(':id/resources')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  addResource(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: AddCourseResourceDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.coursesService.addResource(req.user, id, body);
  }

  @Delete(':id/resources/:resourceId')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  async removeResource(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Param('resourceId') resourceId: string,
  ) {
    if (!req.user) throw new UnauthorizedException();
    await this.coursesService.removeResource(req.user, id, resourceId);
    return { success: true };
  }

  @Patch(':id/resources/reorder')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  reorderResources(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: ReorderCourseResourcesDto,
  ) {
    if (!req.user) throw new UnauthorizedException();
    return this.coursesService.reorderResources(req.user, id, body);
  }

  // Mes formations (créateur / université / admin)

  @Get('my')
  @UseGuards(JwtAuthGuard)
  listMyCourses(@Req() req: AuthedRequest) {
    if (!req.user) throw new UnauthorizedException();
    return this.coursesService.findMyCourses(req.user);
  }

  @Get('my/:id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.CREATOR, Role.UNIVERSITY, Role.ADMIN)
  getMyCourse(@Req() req: AuthedRequest, @Param('id') id: string) {
    if (!req.user) throw new UnauthorizedException();
    return this.coursesService.findOneForOwner(req.user, id);
  }

  // Lecture catalogue / parcours pour apprenants (lecture seule, publique)

  @Get()
  listPublished() {
    return this.coursesService.findAll();
  }

  @Get(':id')
  getDetails(@Param('id') id: string) {
    return this.coursesService.findOnePublic(id);
  }

  @Get(':id/resources')
  getCourseResources(@Param('id') id: string) {
    return this.coursesService.listResourcesForCourse(id);
  }
}
