import {
  // common
  Module,
} from '@nestjs/common';

import { DocumentSessionPersistenceModule } from './infrastructure/persistence/document/document-persistence.module';
import { RelationalSessionPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { PrismaSessionPersistenceModule } from './infrastructure/persistence/prisma/prisma-persistence.module';
import { SessionService } from './session.service';
import { DatabaseConfig } from '../common/database/config/database-config.type';
import databaseConfig from '../common/database/config/database.config';

// <database-block>
const infrastructurePersistenceModule = (databaseConfig() as DatabaseConfig)
  .isDocumentDatabase
  ? DocumentSessionPersistenceModule
  : (databaseConfig() as DatabaseConfig).orm === 'typeorm'
    ? RelationalSessionPersistenceModule
    : PrismaSessionPersistenceModule;
// </database-block>

@Module({
  imports: [infrastructurePersistenceModule],
  providers: [SessionService],
  exports: [SessionService, infrastructurePersistenceModule],
})
export class SessionModule { }
