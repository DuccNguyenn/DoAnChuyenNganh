import { Module } from '@nestjs/common';
import { CategorisService } from './categoris.service';
import { CategorisController } from './categoris.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Categoris, CategoriSchema } from './schema/categori.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Categoris.name, schema: CategoriSchema },
    ]),
  ],
  controllers: [CategorisController],
  providers: [CategorisService],
  exports: [CategorisService],
})
export class CategorisModule {}
