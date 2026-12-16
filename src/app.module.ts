import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { HealthController } from './health.controller';
import { ServiceClient } from './http/service-client';
import { UsersController } from './users/users.controller';
import { USERS_SERVICE } from './users/users.types';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
  ],
  controllers: [AuthController, UsersController, HealthController],
  providers: [
    {
      provide: USERS_SERVICE,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new ServiceClient(config.getOrThrow<string>('USERS_SERVICE_URL')),
    },
  ],
})
export class AppModule {}
