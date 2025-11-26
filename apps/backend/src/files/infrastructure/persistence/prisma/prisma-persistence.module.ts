import { Module } from '@nestjs/common';
import { PrismaModule } from '@common/database/prisma.module';
import { FileRepository } from '../file.repository';
import { FilePrismaRepository } from './repositories/file.repository';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: FileRepository,
      useClass: FilePrismaRepository,
    },
  ],
  exports: [FileRepository],
})
export class PrismaFilePersistenceModule { }
