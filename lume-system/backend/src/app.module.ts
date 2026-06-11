import { Module } from '@nestjs/common';
import { PatientsModule } from './patients/patients.module';
import { EventsModule } from './events/events.module';
import { EvolutionsModule } from './evolutions/evolutions.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [
    PatientsModule,
    EventsModule,
    EvolutionsModule
  ],
  providers: [PrismaService],
})
export class AppModule {}
