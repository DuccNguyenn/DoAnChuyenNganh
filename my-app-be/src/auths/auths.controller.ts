import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auths.service';
import { LocalAuthGuard } from './passport/local-auth.guard';
import { ChangePassAuthDto, CodeAuthDto, CreateAuthDto } from './dto/create-auth.dto';
import { Public, ResponseMessage } from './decorator/customize';
import { MailerService } from '@nestjs-modules/mailer';

@Controller('auths')
export class AuthsController {
  constructor(
    private readonly authservice: AuthService,
    private readonly mailerService: MailerService,
  ) {}

  @Post('login')
  @ResponseMessage('Fetch Login')
  @Public()
  @UseGuards(LocalAuthGuard)
  async handlelogin(@Request() req) {
    return this.authservice.login(req.user);
  }

  @Post('register')
  @Public()
  register(@Body() registerDto: CreateAuthDto) {
    return this.authservice.handleRegister(registerDto);
  }

  @Post('check-code')
  @Public()
  checkCode(@Body() registerDto: CodeAuthDto) {
    return this.authservice.checkCode(registerDto);
  }
  @Post('rety-pass')
  @Public()
  retyPass(@Body('email') email: string) {
    return this.authservice.retyPass(email);
  }

  @Post('change-pass')
  @Public() 
  changePass(@Body() data: ChangePassAuthDto) {
    return this.authservice.changePass(data);
  }

  @Get('mail')
  @Public()
  testMail() {
    this.mailerService.sendMail({
      to: 'phuocnguyenvan360@gmail.com', // list of receivers
      subject: 'Testing Nest MailerModule ✔', // Subject line
      text: 'welcome', // plaintext body
      template: 'register.hbs',
      context: {
        name: 'Duc',
        activationCode: '123456',
      },
    });
    return 'ok';
  }
}
