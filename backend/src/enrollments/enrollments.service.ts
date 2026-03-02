import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtRequestUser } from '../auth/auth.types';
import { Role } from '@prisma/client';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyEnrollments(user: JwtRequestUser) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId: user.userId },
      include: {
        course: {
          include: {
            domains: true,
            items: true,
          },
        },
        resourceProgress: {
          include: { courseResource: true },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });

    return enrollments.map((e) => {
      const courseItems = e.course.items ?? [];
      const total = courseItems.length;
      const completed = e.resourceProgress.filter(
        (p) => p.completedAt != null,
      ).length;
      const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

      return {
        id: e.id,
        courseId: e.courseId,
        course: e.course,
        enrolledAt: e.enrolledAt,
        progressPercent,
        completedCount: completed,
        totalCount: total,
      };
    });
  }

  async enroll(user: JwtRequestUser, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId, isPublished: true },
      include: { items: { orderBy: { orderIndex: 'asc' } } },
    });

    if (!course) throw new NotFoundException('Course not found');

    if (course.type === 'PAID_CREATOR') {
      throw new BadRequestException(
        'Cette formation est payante. Le paiement sera disponible en Phase 4.',
      );
    }

    const existing = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: user.userId, courseId },
      },
    });

    if (existing) return this.getEnrollmentDetail(user, existing.id);

    const created = await this.prisma.enrollment.create({
      data: {
        userId: user.userId,
        courseId,
      },
    });

    return this.getEnrollmentDetail(user, created.id);
  }

  async getEnrollmentDetail(user: JwtRequestUser, enrollmentId: string) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        id: enrollmentId,
        userId: user.userId,
      },
      include: {
        course: {
          include: {
            items: {
              orderBy: { orderIndex: 'asc' },
              include: { resource: true },
            },
            domains: true,
          },
        },
        resourceProgress: { include: { courseResource: true } },
      },
    });

    if (!enrollment) throw new NotFoundException('Enrollment not found');

    const items = enrollment.course?.items ?? [];
    const total = items.length;
    const completed = enrollment.resourceProgress.filter(
      (p) => p.completedAt != null,
    ).length;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    const progressByResource = new Map(
      enrollment.resourceProgress.map((p) => [
        p.courseResourceId,
        {
          completedAt: p.completedAt,
          score: p.score,
        },
      ]),
    );

    const itemsWithProgress = items.map((item) => ({
      ...item,
      isCompleted: progressByResource.get(item.id)?.completedAt != null,
      completedAt: progressByResource.get(item.id)?.completedAt,
      score: progressByResource.get(item.id)?.score,
    }));

    return {
      ...enrollment,
      course: {
        ...enrollment.course,
        items: itemsWithProgress,
      },
      progressPercent,
      completedCount: completed,
      totalCount: total,
    };
  }

  async markResourceCompleted(
    user: JwtRequestUser,
    enrollmentId: string,
    courseResourceId: string,
    score?: number,
  ) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        id: enrollmentId,
        userId: user.userId,
      },
      include: {
        course: {
          include: {
            items: true,
          },
        },
      },
    });

    if (!enrollment) throw new NotFoundException('Enrollment not found');

    const itemExists = enrollment.course?.items?.some(
      (i) => i.id === courseResourceId,
    );
    if (!itemExists) {
      throw new BadRequestException('Resource not in this course');
    }

    await this.prisma.enrollmentResourceProgress.upsert({
      where: {
        enrollmentId_courseResourceId: {
          enrollmentId,
          courseResourceId,
        },
      },
      create: {
        enrollmentId,
        courseResourceId,
        completedAt: new Date(),
        score: score ?? null,
      },
      update: {
        completedAt: new Date(),
        score: score ?? undefined,
      },
    });

    return this.getEnrollmentDetail(user, enrollmentId);
  }
}
