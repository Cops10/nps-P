import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AddCourseResourceDto } from './dto/add-course-resource.dto';
import type { JwtRequestUser } from '../auth/auth.types';
import { Course, CourseResource, CourseType, Role } from '@prisma/client';
import { ReorderCourseResourcesDto } from './dto/reorder-course-resources.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveOwnerForUser(user: JwtRequestUser, type: CourseType) {
    if (type === CourseType.PAID_CREATOR) {
      if (user.role !== Role.CREATOR && user.role !== Role.ADMIN) {
        throw new ForbiddenException(
          'Only creators or admins can create paid courses',
        );
      }
    }

    if (type === CourseType.FREE_UNIVERSITY) {
      if (user.role !== Role.UNIVERSITY && user.role !== Role.ADMIN) {
        throw new ForbiddenException(
          'Only universities or admins can create free university courses',
        );
      }
    }

    if (user.role === Role.CREATOR) {
      const creator = await this.prisma.creatorProfile.findFirst({
        where: { userId: user.userId },
      });
      if (!creator)
        throw new ForbiddenException('Creator profile not found for user');
      return { creatorProfileId: creator.id, universityProfileId: undefined };
    }

    if (user.role === Role.UNIVERSITY) {
      const university = await this.prisma.universityProfile.findFirst({
        where: { userId: user.userId },
      });
      if (!university)
        throw new ForbiddenException('University profile not found for user');
      return {
        creatorProfileId: undefined,
        universityProfileId: university.id,
      };
    }

    // ADMIN : owner non fixé explicitement, géré plus tard si besoin
    return { creatorProfileId: undefined, universityProfileId: undefined };
  }

  async create(user: JwtRequestUser, dto: CreateCourseDto): Promise<Course> {
    if (dto.type === CourseType.PAID_CREATOR) {
      if (dto.priceCents === undefined) {
        throw new BadRequestException(
          'priceCents is required for PAID_CREATOR courses',
        );
      }
    }

    if (dto.type === CourseType.FREE_UNIVERSITY) {
      if (dto.priceCents !== undefined) {
        throw new BadRequestException(
          'priceCents is not allowed for FREE_UNIVERSITY courses',
        );
      }
      if (dto.currency !== undefined) {
        throw new BadRequestException(
          'currency is not allowed for FREE_UNIVERSITY courses',
        );
      }
    }

    const { domainIds, ...rest } = dto;
    const owner = await this.resolveOwnerForUser(user, dto.type);

    return this.prisma.course.create({
      data: {
        ...rest,
        ...owner,
        domains:
          domainIds && domainIds.length > 0
            ? { connect: domainIds.map((id) => ({ id })) }
            : undefined,
      },
    });
  }

  async findAll(): Promise<Course[]> {
    return this.prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      include: {
        domains: true,
      },
    });
  }

  async findMyCourses(user: JwtRequestUser): Promise<Course[]> {
    if (user.role === Role.ADMIN) {
      return this.prisma.course.findMany({
        orderBy: { createdAt: 'desc' },
        include: { domains: true },
      });
    }
    if (user.role === Role.CREATOR) {
      const creator = await this.prisma.creatorProfile.findFirst({
        where: { userId: user.userId },
      });
      if (!creator) return [];
      return this.prisma.course.findMany({
        where: { creatorProfileId: creator.id },
        orderBy: { createdAt: 'desc' },
        include: { domains: true },
      });
    }
    if (user.role === Role.UNIVERSITY) {
      const university = await this.prisma.universityProfile.findFirst({
        where: { userId: user.userId },
      });
      if (!university) return [];
      return this.prisma.course.findMany({
        where: { universityProfileId: university.id },
        orderBy: { createdAt: 'desc' },
        include: { domains: true },
      });
    }
    return [];
  }

  async findOneForOwner(user: JwtRequestUser, id: string): Promise<Course> {
    const course = await this.assertCanMutateCourse(user, id);
    return this.prisma.course.findUniqueOrThrow({
      where: { id: course.id },
      include: {
        domains: true,
        items: {
          orderBy: { orderIndex: 'asc' },
          include: { resource: true },
        },
      },
    }) as Promise<Course>;
  }

  async findOnePublic(id: string): Promise<Course> {
    const course = await this.prisma.course.findFirst({
      where: { id, isPublished: true },
      include: {
        domains: true,
        items: {
          orderBy: { orderIndex: 'asc' },
          include: { resource: true },
        },
      },
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  private async assertCanMutateCourse(
    user: JwtRequestUser,
    courseId: string,
  ): Promise<Course> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) throw new NotFoundException('Course not found');

    if (user.role === Role.ADMIN) return course;

    if (user.role === Role.CREATOR && course.creatorProfileId) {
      const creator = await this.prisma.creatorProfile.findFirst({
        where: { id: course.creatorProfileId },
      });
      if (creator && creator.userId === user.userId) return course;
    }

    if (user.role === Role.UNIVERSITY && course.universityProfileId) {
      const university = await this.prisma.universityProfile.findFirst({
        where: { id: course.universityProfileId },
      });
      if (university && university.userId === user.userId) return course;
    }

    throw new ForbiddenException('You are not allowed to modify this course');
  }

  async update(
    user: JwtRequestUser,
    id: string,
    dto: UpdateCourseDto,
  ): Promise<Course> {
    const existing = await this.assertCanMutateCourse(user, id);
    if (dto.type && dto.type !== existing.type) {
      throw new BadRequestException('Course type cannot be changed');
    }

    if (existing.type === CourseType.FREE_UNIVERSITY) {
      if (dto.priceCents !== undefined) {
        throw new BadRequestException(
          'priceCents is not allowed for FREE_UNIVERSITY courses',
        );
      }
      if (dto.currency !== undefined) {
        throw new BadRequestException(
          'currency is not allowed for FREE_UNIVERSITY courses',
        );
      }
    }

    const { domainIds, ...rest } = dto;

    return this.prisma.course.update({
      where: { id: existing.id },
      data: {
        ...rest,
        domains:
          domainIds && domainIds.length > 0
            ? {
                set: domainIds.map((d) => ({ id: d })),
              }
            : undefined,
      },
      include: { domains: true },
    });
  }

  async remove(user: JwtRequestUser, id: string): Promise<void> {
    const existing = await this.assertCanMutateCourse(user, id);
    await this.prisma.course.delete({ where: { id: existing.id } });
  }

  async addResource(
    user: JwtRequestUser,
    courseId: string,
    dto: AddCourseResourceDto,
  ): Promise<CourseResource> {
    const course = await this.assertCanMutateCourse(user, courseId);
    const resource = await this.prisma.resource.findUnique({
      where: { id: dto.resourceId },
    });
    if (!resource) throw new NotFoundException('Resource not found');

    // On s’assure que le propriétaire du cours est aussi le propriétaire de la ressource (sauf ADMIN)
    if (user.role !== Role.ADMIN) {
      if (
        course.creatorProfileId &&
        resource.creatorProfileId !== course.creatorProfileId
      ) {
        throw new ForbiddenException(
          'Resource must belong to the same creator as the course',
        );
      }
      if (
        course.universityProfileId &&
        resource.universityProfileId !== course.universityProfileId
      ) {
        throw new ForbiddenException(
          'Resource must belong to the same university as the course',
        );
      }
    }

    return this.prisma.courseResource.create({
      data: {
        courseId: course.id,
        resourceId: resource.id,
        orderIndex: dto.orderIndex,
        isOptional: dto.isOptional ?? false,
      },
    });
  }

  async removeResource(
    user: JwtRequestUser,
    courseId: string,
    resourceId: string,
  ): Promise<void> {
    const course = await this.assertCanMutateCourse(user, courseId);
    await this.prisma.courseResource.delete({
      where: {
        courseId_resourceId: {
          courseId: course.id,
          resourceId,
        },
      },
    });
  }

  async reorderResources(
    user: JwtRequestUser,
    courseId: string,
    dto: ReorderCourseResourcesDto,
  ): Promise<CourseResource[]> {
    const course = await this.assertCanMutateCourse(user, courseId);
    const existing = await this.prisma.courseResource.findMany({
      where: { courseId: course.id },
    });

    const existingByResourceId = new Set(existing.map((i) => i.resourceId));
    const seenResourceIds = new Set<string>();
    const seenOrderIndexes = new Set<number>();

    for (const item of dto.items) {
      if (seenResourceIds.has(item.resourceId)) {
        throw new BadRequestException(
          'Duplicate resourceId in reorder payload',
        );
      }
      if (seenOrderIndexes.has(item.orderIndex)) {
        throw new BadRequestException(
          'Duplicate orderIndex in reorder payload',
        );
      }
      seenResourceIds.add(item.resourceId);
      seenOrderIndexes.add(item.orderIndex);

      if (!existingByResourceId.has(item.resourceId)) {
        throw new BadRequestException(
          `Resource ${item.resourceId} is not in this course`,
        );
      }
    }

    await this.prisma.$transaction(async (tx) => {
      // 1) Move to temporary negative indexes to avoid unique collisions
      for (let i = 0; i < dto.items.length; i++) {
        const item = dto.items[i];
        await tx.courseResource.update({
          where: {
            courseId_resourceId: {
              courseId: course.id,
              resourceId: item.resourceId,
            },
          },
          data: { orderIndex: -(i + 1) },
        });
      }

      // 2) Apply final indexes
      for (const item of dto.items) {
        await tx.courseResource.update({
          where: {
            courseId_resourceId: {
              courseId: course.id,
              resourceId: item.resourceId,
            },
          },
          data: { orderIndex: item.orderIndex },
        });
      }
    });

    return this.prisma.courseResource.findMany({
      where: { courseId: course.id },
      orderBy: { orderIndex: 'asc' },
      include: { resource: true },
    });
  }

  async listResourcesForCourse(courseId: string): Promise<CourseResource[]> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course || !course.isPublished) {
      throw new NotFoundException('Course not found');
    }

    return this.prisma.courseResource.findMany({
      where: { courseId },
      orderBy: { orderIndex: 'asc' },
      include: { resource: true },
    });
  }
}
