import { Module } from '@nestjs/common';
import { PrismaModule } from '@common/database/prisma.module';
import { SessionRepository } from '../session.repository';
import { SessionPrismaRepository } from './repositories/session.repository';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: SessionRepository,
      useClass: SessionPrismaRepository,
    },
  ],
  exports: [SessionRepository],
})
export class PrismaSessionPersistenceModule { }
