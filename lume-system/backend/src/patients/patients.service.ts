import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(search?: string, origin?: string) {
    return this.prisma.patient.findMany({
      where: {
        ...(search && {
          nome: { contains: search }
        }),
        ...(origin && origin !== 'Todos' && {
          origem: origin
        })
      }
    });
  }

  async findOne(id: string) {
    return this.prisma.patient.findUnique({
      where: { id }
    });
  }

  async create(data: any) {
    return this.prisma.patient.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.patient.update({
      where: { id },
      data
    });
  }

  async remove(id: string) {
    return this.prisma.patient.delete({
      where: { id }
    });
  }
}
