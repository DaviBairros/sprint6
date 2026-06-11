import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.event.findMany();
  }

  async findByPatient(pacienteId: string) {
    return this.prisma.event.findMany({
      where: { pacienteId }
    });
  }

  async create(pacienteId: string, data: any) {
    const patientObj = await this.prisma.patient.findUnique({
      where: { id: pacienteId }
    });
    if (!patientObj) {
      throw new Error('Paciente não encontrado');
    }
    return this.prisma.event.create({
      data: {
        pacienteId,
        pacienteNome: patientObj.nome,
        ...data
      }
    });
  }
}
