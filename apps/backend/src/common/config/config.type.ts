import { AppConfig } from './app-config.type';
import { AppleConfig } from '@common/auth/auth-apple/config/apple-config.type';
import { AuthConfig } from '@common/auth/config/auth-config.type';
import { DatabaseConfig } from '@common/database/config/database-config.type';
import { FacebookConfig } from '@common/auth/auth-facebook/config/facebook-config.type';
import { FileConfig } from '@/files/config/file-config.type';
import { GoogleConfig } from '@common/auth/auth-google/config/google-config.type';
import { MailConfig } from '@/mail/config/mail-config.type';

export type AllConfigType = {
  app: AppConfig;
  apple: AppleConfig;
  auth: AuthConfig;
  database: DatabaseConfig;
  facebook: FacebookConfig;
  file: FileConfig;
  google: GoogleConfig;
  mail: MailConfig;
};
