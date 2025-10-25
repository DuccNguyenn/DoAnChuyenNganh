import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { comparePasswordHelper } from 'src/helpers/utils';
import { JwtService } from '@nestjs/jwt';
import { ChangePassAuthDto, CodeAuthDto, CreateAuthDto } from './dto/create-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findbyEmail(username);
    console.log(user);
    if (!user) return null;
    const isValidPassword = await comparePasswordHelper(pass, user.password);
    if (!isValidPassword) return null;
    return user;
  }

  async login(user: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const payload = { username: user.email, sub: user._id };
    console.log(payload);
    return {
      user: {
        email: user.email,
        _id: user._id,
        name: user.name,
        role: user.role,
      },

      access_token: this.jwtService.sign(payload),
    };
  }

  // Code tự logic
  handleRegister = async (registerDto: CreateAuthDto) => {
    return await this.usersService.handleRegister(registerDto);
  };

  checkCode = async (data: CodeAuthDto) => {
    return await this.usersService.handleActive(data);
  };
  retyPass = async (data: string) => {
    return await this.usersService.handleRetyPass(data);
  };

  changePass = async (data: ChangePassAuthDto) => {
    return await this.usersService.handleChangePass(data);
  }
}
