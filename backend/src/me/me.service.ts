import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtRequestUser } from '../auth/auth.types';
import { Role } from '@prisma/client';
import { CreateCreatorProfileDto } from './dto/create-creator-profile.dto';
import { UpdateCreatorProfileDto } from './dto/update-creator-profile.dto';
import { CreateUniversityProfileDto } from './dto/create-university-profile.dto';
import { UpdateUniversityProfileDto } from './dto/update-university-profile.dto';

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  async getCreatorProfile(user: JwtRequestUser) {
    const profile = await this.prisma.creatorProfile.findFirst({
      where: { userId: user.userId },
    });
    if (!profile) throw new NotFoundException('Creator profile not found');
    return profile;
  }

  async becomeCreator(user: JwtRequestUser, dto: CreateCreatorProfileDto) {
    const allowedRoles: Role[] = [Role.LEARNER, Role.CREATOR, Role.ADMIN];
    if (!allowedRoles.includes(user.role as Role)) {
      throw new ForbiddenException('Not allowed to create creator profile');
    }

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.creatorProfile.findFirst({
        where: { userId: user.userId },
      });
      if (existing) return existing;

      const dbUser = await tx.user.findUnique({ where: { id: user.userId } });
      if (!dbUser) throw new NotFoundException('User not found');

      if (dbUser.role === Role.UNIVERSITY) {
        throw new BadRequestException('User already has UNIVERSITY role');
      }

      if (dbUser.role === Role.LEARNER) {
        await tx.user.update({
          where: { id: dbUser.id },
          data: { role: Role.CREATOR },
        });
      }

      return tx.creatorProfile.create({
        data: {
          userId: dbUser.id,
          displayName: dto.displayName,
          bio: dto.bio,
          avatarUrl: dto.avatarUrl,
          bannerUrl: dto.bannerUrl,
          websiteUrl: dto.websiteUrl,
        },
      });
    });
  }

  async updateCreatorProfile(
    user: JwtRequestUser,
    dto: UpdateCreatorProfileDto,
  ) {
    const profile = await this.prisma.creatorProfile.findFirst({
      where: { userId: user.userId },
    });
    if (!profile) throw new NotFoundException('Creator profile not found');

    return this.prisma.creatorProfile.update({
      where: { id: profile.id },
      data: dto,
    });
  }

  async getUniversityProfile(user: JwtRequestUser) {
    const profile = await this.prisma.universityProfile.findFirst({
      where: { userId: user.userId },
    });
    if (!profile) throw new NotFoundException('University profile not found');
    return profile;
  }

  async becomeUniversity(
    user: JwtRequestUser,
    dto: CreateUniversityProfileDto,
  ) {
    const allowedRoles: Role[] = [Role.LEARNER, Role.UNIVERSITY, Role.ADMIN];
    if (!allowedRoles.includes(user.role as Role)) {
      throw new ForbiddenException('Not allowed to create university profile');
    }

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.universityProfile.findFirst({
        where: { userId: user.userId },
      });
      if (existing) return existing;

      const dbUser = await tx.user.findUnique({ where: { id: user.userId } });
      if (!dbUser) throw new NotFoundException('User not found');

      if (dbUser.role === Role.CREATOR) {
        throw new BadRequestException('User already has CREATOR role');
      }

      if (dbUser.role === Role.LEARNER) {
        await tx.user.update({
          where: { id: dbUser.id },
          data: { role: Role.UNIVERSITY },
        });
      }

      return tx.universityProfile.create({
        data: {
          userId: dbUser.id,
          name: dto.name,
          description: dto.description,
          logoUrl: dto.logoUrl,
          websiteUrl: dto.websiteUrl,
          contactEmail: dto.contactEmail,
          isVerified: false,
        },
      });
    });
  }

  async updateUniversityProfile(
    user: JwtRequestUser,
    dto: UpdateUniversityProfileDto,
  ) {
    const profile = await this.prisma.universityProfile.findFirst({
      where: { userId: user.userId },
    });
    if (!profile) throw new NotFoundException('University profile not found');

    // isVerified n'est pas modifiable ici
    return this.prisma.universityProfile.update({
      where: { id: profile.id },
      data: dto,
    });
  }
}
