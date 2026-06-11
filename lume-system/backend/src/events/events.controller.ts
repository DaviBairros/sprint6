import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { EventsService } from './events.service';

@Controller('api')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('events')
  async findAll() {
    return this.eventsService.findAll();
  }

  @Get('patients/:id/events')
  async findByPatient(@Param('id') pacienteId: string) {
    return this.eventsService.findByPatient(pacienteId);
  }

  @Post('patients/:id/events')
  async create(@Param('id') pacienteId: string, @Body() data: any) {
    return this.eventsService.create(pacienteId, data);
  }
}
