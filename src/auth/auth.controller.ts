import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IsNotEmpty, IsString } from 'class-validator';
import { ServiceClient } from '../http/service-client';
import { User, USERS_SERVICE } from '../users/users.types';

export class LoginDto {
  @IsNotEmpty({ message: 'Informe o e-mail' })
  @IsString({ message: 'Informe o e-mail' })
  email: string;

  @IsNotEmpty({ message: 'Informe a senha' })
  @IsString({ message: 'Informe a senha' })
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(USERS_SERVICE) private readonly usersService: ServiceClient,
    private readonly jwt: JwtService,
  ) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto): Promise<{ accessToken: string; user: User }> {
    const user = await this.usersService.post<User>('/users/verify-credentials', dto);
    return { accessToken: await this.jwt.signAsync({ sub: user.id }), user };
  }
}
