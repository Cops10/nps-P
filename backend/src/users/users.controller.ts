import {
  Controller,
  Get,
  Param,
  Patch,
  Body,
  NotFoundException,
  UseGuards,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SameUserOrAdminGuard } from '../auth/same-user-or-admin.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard, SameUserOrAdminGuard)
  async getById(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    if (!user || !user.isActive) throw new NotFoundException('User not found');
    return user;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, SameUserOrAdminGuard)
  async update(@Param('id') id: string, @Body() body: UpdateUserDto) {
    const user = await this.usersService.findById(id);
    if (!user || !user.isActive) throw new NotFoundException('User not found');
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.ADMIN)
  async softDelete(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    if (!user || !user.isActive) throw new NotFoundException('User not found');
    await this.usersService.softDelete(id);
    return { success: true };
  }
}
