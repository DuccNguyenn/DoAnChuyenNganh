import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { Public } from 'src/auths/decorator/customize';

import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Public()
  @Post()
  async create(@Body() createCartDto: CreateCartDto) {
    const data = await this.cartService.create(createCartDto);

    return {
      statusCode: 200,
      message: 'Thêm giỏ hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('user/:userId')
  async findAll(@Param('userId') userId: string) {
    const data = await this.cartService.findByUser(userId);
    return {
      statusCode: 200,
      message: 'Lấy giỏ hàng thành công',
      data: data,
    };
  }


  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cartService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
    return this.cartService.update(+id, updateCartDto);
  }


  @Public()
  @Delete('product/:userId/:productId')
  async removeProduct(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
  ) {
    const data = await this.cartService.removeProduct(userId, productId);
    return {
      statusCode: 200,
      message: 'Xóa sản phẩm khỏi giỏ hàng thành công',
      data: data,
    }
  }
}