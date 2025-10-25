import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Products, ProductSchema } from './schema/product.schema';
import { Categoris, CategoriSchema } from 'src/categoris/schema/categori.schema';

@Module({
  imports : [
    MongooseModule.forFeature([
      { name: Products.name, schema: ProductSchema },
      {name : Categoris.name, schema: CategoriSchema}
    ]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
