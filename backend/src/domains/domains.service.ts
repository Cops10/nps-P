import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDomainDto } from './dto/create-domain.dto';
import { UpdateDomainDto } from './dto/update-domain.dto';
import { Domain } from '@prisma/client';

@Injectable()
export class DomainsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateDomainDto): Promise<Domain> {
    return this.prisma.domain.create({ data });
  }

  async findAll(): Promise<Domain[]> {
    return this.prisma.domain.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string): Promise<Domain> {
    const domain = await this.prisma.domain.findUnique({ where: { id } });
    if (!domain) throw new NotFoundException('Domain not found');
    return domain;
  }

  async update(id: string, data: UpdateDomainDto): Promise<Domain> {
    const existing = await this.prisma.domain.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Domain not found');
    return this.prisma.domain.update({ where: { id }, data });
  }

  async remove(id: string): Promise<void> {
    const existing = await this.prisma.domain.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Domain not found');
    await this.prisma.domain.delete({ where: { id } });
  }
}
