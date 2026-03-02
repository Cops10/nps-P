import { Injectable, BadRequestException } from '@nestjs/common';
import { UsersService, UserWithoutPassword } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    const existing = await this.usersService.findByEmail(payload.email);
    if (existing) throw new BadRequestException('Email already in use');

    const hashedPassword = await bcrypt.hash(payload.password, 10);
    const user = await this.usersService.create({
      email: payload.email,
      password: hashedPassword,
      firstName: payload.firstName,
      lastName: payload.lastName,
    });
    const token = this.signToken(user.id, user.email, user.role);
    return { user, access_token: token };
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserWithoutPassword | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    if (!user.isActive) return null;
    const match = await bcrypt.compare(password, user.password);
    if (!match) return null;
    // On supprime le mot de passe avant de renvoyer l'utilisateur
    const { password: removedPassword, ...rest } = user;
    void removedPassword;
    return rest;
  }

  login(user: UserWithoutPassword) {
    const token = this.signToken(user.id, user.email, user.role);
    return { access_token: token };
  }

  /** Retourne l'utilisateur à jour depuis la DB (rôle actuel après « devenir créateur » etc.) */
  async getCurrentUser(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) return null;
    return {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
  }

  private signToken(sub: string, email: string, role: string) {
    return this.jwtService.sign({ sub, email, role });
  }
}
