import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  @ApiResponse({ status: 200, description: 'Returns current user information.'})
  @ApiResponse({ status: 401, description: 'Unauthorized.'})
  getMe(@Request() req) {
    return this.usersService.findById(req.user.userId);
  }
}