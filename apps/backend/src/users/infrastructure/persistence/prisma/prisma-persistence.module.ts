import { Module } from '@nestjs/common';
import { PrismaModule } from '@common/database/prisma.module';
import { UserRepository } from '../user.repository';
import { UsersPrismaRepository } from './repositories/user.repository';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: UserRepository,
      useClass: UsersPrismaRepository,
    },
  ],
  exports: [UserRepository],
})
export class PrismaUserPersistenceModule { }
