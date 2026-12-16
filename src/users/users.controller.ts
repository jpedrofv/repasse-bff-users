import { Body, Controller, Get, Inject, Post, Put, UseGuards } from '@nestjs/common';
import { CurrentUserId, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ServiceClient } from '../http/service-client';
import { CreateUserDto, UpdateUserDto } from './users.dto';
import { Recipient, User, USERS_SERVICE } from './users.types';

@Controller('users')
export class UsersController {
  constructor(@Inject(USERS_SERVICE) private readonly usersService: ServiceClient) {}

  @Post()
  register(@Body() dto: CreateUserDto): Promise<User> {
    return this.usersService.post<User>('/users', dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUserId() userId: string): Promise<User> {
    return this.usersService.get<User>(`/users/${userId}`);
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  updateMe(@CurrentUserId() userId: string, @Body() dto: UpdateUserDto): Promise<User> {
    return this.usersService.put<User>(`/users/${userId}`, dto);
  }

  /** Todos os outros usuários, sem e-mail. */
  @Get('recipients')
  @UseGuards(JwtAuthGuard)
  async recipients(@CurrentUserId() userId: string): Promise<Recipient[]> {
    const users = await this.usersService.get<User[]>('/users');
    return users
      .filter((user) => user.id !== userId)
      .map(({ id, name, account }) => ({ id, name, account }));
  }
}
