import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerUserDto: RegisterUserDto) {
    try {
      const user = await this.usersService.create({
        email: registerUserDto.email,
        password: registerUserDto.password,
      });

      const { passwordHash, ...result } = user.toObject();
      return result;

    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Bu e-posta adresi zaten kullanılıyor.');
      }
      throw new InternalServerErrorException();
    }
  }

  async login(loginUserDto: LoginUserDto): Promise<{ accessToken: string, refreshToken: string }> {
    const { email, password } = loginUserDto;

    const user = await this.usersService.findOneByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Geçersiz kimlik bilgileri.');
    }

    const isPasswordMatching = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordMatching) {
      throw new UnauthorizedException('Geçersiz kimlik bilgileri.');
    }

    const payload = { email: user.email, sub: user._id.toString() };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d'
    });

    return {
      accessToken,
      refreshToken,
    };
  }
  
  async refreshToken(userId: string, email: string) {
    const payload = { email: email, sub: userId };
    const newAccessToken = this.jwtService.sign(payload);

    return {
      accessToken: newAccessToken,
    };
  }
}