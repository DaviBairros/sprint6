import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { EvolutionsService } from './evolutions.service';

@Controller('api/patients/:id/evolutions')
export class EvolutionsController {
  constructor(private readonly evolutionsService: EvolutionsService) {}

  @Get()
  async findByPatient(@Param('id') pacienteId: string) {
    return this.evolutionsService.findByPatient(pacienteId);
  }

  @Post()
  async create(@Param('id') pacienteId: string, @Body() data: any) {
    return this.evolutionsService.create(pacienteId, data);
  }
}
