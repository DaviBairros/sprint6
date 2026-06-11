import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { PatientsService } from './patients.service';

@Controller('api/patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  async findAll(
    @Query('s') search?: string,
    @Query('origin') origin?: string,
  ) {
    return this.patientsService.findAll(search, origin);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Post()
  async create(@Body() data: any) {
    return this.patientsService.create(data);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.patientsService.update(id, data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.patientsService.remove(id);
  }
}
