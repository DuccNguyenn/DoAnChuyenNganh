import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { MongooseModule } from '@nestjs/mongoose';

import { Products, ProductSchema } from 'src/products/schema/product.schema';
import { Order, OrderSchema } from './schema/order.schema';
import { User, UserSchema } from 'src/users/schemas/user.schema';
import { Pay, PaySchema } from 'src/pay/schema/pay.schema';
import { VnpayModule } from '@khoimd/nestjs-vnpay';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: Products.name, schema: ProductSchema },
      { name: User.name, schema: UserSchema },
      { name: Pay.name, schema: PaySchema },
    ]),
    VnpayModule.register({
      tmnCode: 'GZTTPTHX',
      secureSecret: '028OPHLBRR9B2CHWMNDV0SLSNP8FYNXG',
      vnpayHost: 'https://sandbox.vnpayment.vn',
    }),
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
