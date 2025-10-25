import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Public } from 'src/auths/decorator/customize';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ConfirmOrderItemDto } from './dto/confirm-order.dto';
import { Request, Response } from 'express';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Public()
  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Req() req: Request) {
    createOrderDto.ipAddr = req.ip;
    const data = await this.orderService.create(createOrderDto);
    return {
      statusCode: 200,
      message: 'Tạo đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('user/:userId')
  async findAll(@Param('userId') userId: string) {
    const data = await this.orderService.findByUser(userId);
    return {
      statusCode: 200,
      message: 'Lấy đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get()
  async findAllOrder() {
    const data = await this.orderService.findAll();
    return {
      statusCode: 200,
      message: 'Lấy tất cả đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Patch('confirm-item')
  async confirmOrder(@Body() dto: ConfirmOrderItemDto) {
    return this.orderService.confirmItem(dto.orderId, dto.productId);
  }

  @Public()
  @Patch()
  async update(@Body() updateOrderDto: UpdateOrderDto) {
    const data = await this.orderService.update(updateOrderDto);
    return {
      statusCode: 200,
      message: 'Xác nhận đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }

  @Public()
  @Get('search')
  async searchOrder(
    @Query('q') search: string,
    @Query('limit') limit: string = '10',
  ) {
    const data = await this.orderService.searchOrder(search, parseInt(limit));
    return {
      statusCode: 200,
      message: 'Tìm kiếm đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('pending')
  async getPendingOrders(@Query('limit') limit: string = '10') {
    const data = await this.orderService.filterPendingOrders(parseInt(limit));
    return {
      statusCode: 200,
      message: 'Lấy đơn hàng chờ xác nhận thành công',
      data: data,
    };
  }

  @Public()
  @Get('static')
  async getStatic() {
    const data = await this.orderService.getStatic();
    return {
      statusCode: 200,
      message: 'Lấy thống kê đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('statistics')
  async getStatistics() {
    const data = await this.orderService.getStatic();
    return {
      statusCode: 200,
      message: 'Lấy thống kê đơn hàng thành công',
      data: data,
    };
  }

  @Public()
  @Get('monthly')
  async getMonthly(@Query('year') year?: string) {
    const parsedYear = Number(year);
    const currentYear = new Date().getFullYear();
    const validYear =
      Number.isInteger(parsedYear) && parsedYear >= 1970 && parsedYear <= 3000
        ? parsedYear
        : currentYear;

    const data = await this.orderService.getStaticByMonth(validYear);
    return data;
  }
  @Public()
  @Post('create-vnpay')
  async createOrderWithVNPay(
    @Body() body: CreateOrderDto,
  ) {
    // Chỉ cần thêm 3 dòng này
    const data = await this.orderService.createOrderWithVNPay(body);
    return {
      statusCode: 20,
      message: 'Tạo URL thanh toán thành công',
      data: data, // data bây giờ sẽ là { order, paymentUrl }
    };
  }

  @Public()
  @Get('vnpay_return')
  async vnpayReturn(@Query() query: any, @Res() res: Response) { // <-- 3. Inject res
    const result = await this.orderService.handleVNPayReturn(query);

    if (result.message.includes('thành công')) {
      return res.redirect('http://localhost:3000/order');
    } else {
      return res.redirect('http://localhost:3000/cart');
    }
  }
}
