import { Controller, Get, Post, Body } from '@nestjs/common';
import { PayService } from './pay.service';
import { CreatePayDto } from './dto/create-pay.dto';
import { Public } from 'src/auths/decorator/customize';

@Controller('pay')
export class PayController {
  constructor(private readonly payService: PayService) {}

  @Public()
  @Post()
  create(@Body() createPayDto: CreatePayDto) {
    return this.payService.create(createPayDto);
  }

  @Public()
  @Get()
  findAll() {
    return this.payService.findAll();
  }

}
