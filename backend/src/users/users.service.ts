import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';

/** Utilisateur sans mot de passe, pour tout retour exposé à l'API */
export type UserWithoutPassword = Omit<User, 'password'>;

function withoutPassword<T extends { password?: string }>(
  user: T,
): Omit<T, 'password'> {
  // On supprime le mot de passe avant de renvoyer l'utilisateur
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...rest } = user;
  return rest;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Utilisé uniquement pour la validation auth (login) ; retourne le mot de passe. */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { email, isActive: true } });
  }

  async create(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.create({ data });
    return withoutPassword(user);
  }

  async findById(id: string): Promise<UserWithoutPassword | null> {
    const user = await this.prisma.user.findFirst({
      where: { id, isActive: true },
    });
    return user ? withoutPassword(user) : null;
  }

  async update(
    id: string,
    data: Partial<{
      firstName: string;
      lastName: string;
      bio?: string;
      avatarUrl?: string;
      isActive?: boolean;
    }>,
  ): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.update({ where: { id }, data });
    return withoutPassword(user);
  }

  async softDelete(id: string): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    });
    return withoutPassword(user);
  }
}
