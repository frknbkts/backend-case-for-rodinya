// src/users/users.controller.ts
import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Bu endpoint'e erişmek için geçerli bir JWT gerekir.
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  getMe(@Request() req) {
    // JwtStrategy'nin validate metodu, token'dan aldığı payload'u req.user'a ekler.
    // Biz de bu bilgiyi kullanarak kullanıcıyı veritabanından bulabiliriz.
    // Ancak şimdilik sadece req.user'ı döndürelim.
    // Daha sonra bunu service'e taşıyacağız.
    return this.usersService.findById(req.user.userId);
  }
}