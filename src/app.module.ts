import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/user/user.module';
import { LoggerService } from './common/logger/logger.service';

@Module({
  imports: [UserModule],
  controllers: [AppController],
  providers: [AppService, LoggerService],
})
export class AppModule {}
