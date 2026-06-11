import { Module } from '@nestjs/common';
import { EvolutionsController } from './evolutions.controller';
import { EvolutionsService } from './evolutions.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [EvolutionsController],
  providers: [EvolutionsService, PrismaService],
  exports: [EvolutionsService]
})
export class EvolutionsModule {}
