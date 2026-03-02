import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { JwtRequestUser } from '../auth/auth.types';
import { Resource, Role } from '@prisma/client';

@Injectable()
export class ResourcesService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveOwnerForUser(user: JwtRequestUser) {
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

    if (user.role === Role.ADMIN) {
      return { creatorProfileId: undefined, universityProfileId: undefined };
    }

    throw new ForbiddenException(
      'Only creators, universities or admins can manage resources',
    );
  }

  async create(
    user: JwtRequestUser,
    dto: CreateResourceDto,
  ): Promise<Resource> {
    const owner = await this.resolveOwnerForUser(user);
    const { domainIds, ...rest } = dto;

    return this.prisma.resource.create({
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

  async findAll(): Promise<Resource[]> {
    return this.prisma.resource.findMany({
      orderBy: { createdAt: 'desc' },
      include: { domains: true },
    });
  }

  async findMyResources(user: JwtRequestUser): Promise<Resource[]> {
    if (user.role === Role.ADMIN) {
      return this.prisma.resource.findMany({
        orderBy: { createdAt: 'desc' },
        include: { domains: true },
      });
    }
    const owner = await this.resolveOwnerForUser(user);
    const where =
      owner.creatorProfileId
        ? { creatorProfileId: owner.creatorProfileId }
        : { universityProfileId: owner.universityProfileId };
    return this.prisma.resource.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { domains: true },
    });
  }

  async findOne(id: string): Promise<Resource> {
    const resource = await this.prisma.resource.findUnique({
      where: { id },
      include: { domains: true },
    });
    if (!resource) throw new NotFoundException('Resource not found');
    return resource;
  }

  private async assertCanMutateResource(
    user: JwtRequestUser,
    resourceId: string,
  ): Promise<Resource> {
    const resource = await this.prisma.resource.findUnique({
      where: { id: resourceId },
    });
    if (!resource) throw new NotFoundException('Resource not found');

    if (user.role === Role.ADMIN) return resource;

    if (user.role === Role.CREATOR && resource.creatorProfileId) {
      const creator = await this.prisma.creatorProfile.findFirst({
        where: { id: resource.creatorProfileId },
      });
      if (creator && creator.userId === user.userId) return resource;
    }

    if (user.role === Role.UNIVERSITY && resource.universityProfileId) {
      const university = await this.prisma.universityProfile.findFirst({
        where: { id: resource.universityProfileId },
      });
      if (university && university.userId === user.userId) return resource;
    }

    throw new ForbiddenException('You are not allowed to modify this resource');
  }

  async update(
    user: JwtRequestUser,
    id: string,
    dto: UpdateResourceDto,
  ): Promise<Resource> {
    const existing = await this.assertCanMutateResource(user, id);
    const { domainIds, ...rest } = dto;

    return this.prisma.resource.update({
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
    const existing = await this.assertCanMutateResource(user, id);
    await this.prisma.resource.delete({ where: { id: existing.id } });
  }
}
