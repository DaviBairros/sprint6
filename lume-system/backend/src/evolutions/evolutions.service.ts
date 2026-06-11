import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EvolutionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByPatient(pacienteId: string) {
    return this.prisma.evolution.findMany({
      where: { pacienteId }
    });
  }

  async create(pacienteId: string, data: any) {
    return this.prisma.evolution.create({
      data: {
        pacienteId,
        ...data
      }
    });
  }
}
