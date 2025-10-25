import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UploadedFile,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Public } from 'src/auths/decorator/customize';
import { FileInterceptor } from '@nestjs/platform-express';
import { storageConfig } from 'src/helpers/config';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Post()
  @UseInterceptors(
    FileInterceptor('image', { storage: storageConfig('product') }),
  )
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createProductDto: CreateProductDto,
  ) {
    console.log('Body:', createProductDto);
    console.log('Uploaded File:', file);

    // Gắn tên file ảnh vào DTO
    if (file) {
      const baseUrl = 'http://localhost:8080'; // Định nghĩa trong .env
      const imageUrl = `${baseUrl}/uploads/product/${file.filename}`; // Sử dụng /uploads/product
      createProductDto.image = imageUrl; // Lưu URL đầy đủ
    }
    const data = await this.productsService.create(createProductDto);
    return {
      statusCode: 200,
      message: 'Thêm sản phẩm thành công',
      data: data,
    };
  }

  @Public()
  @Get('search')
  async search(@Query('q') search: string, @Query('limit') limit: number = 10) {
    return await this.productsService.searchProduct(search, limit);
  }

  @Public()
  @Get()
  findAll(
    @Query() query: string,
    @Query('current') current: number,
    @Query('pageSize') pageSize: number,
  ) {
    return this.productsService.findAll(query, current, pageSize);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') _id: string) {
    return this.productsService.findOne(_id);
  }

  @Public()
  @Patch()
  update(@Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(updateProductDto);
  }

  @Public()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Public()
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', { storage: storageConfig('products') }),
  )
  uploadFile(@Req() req: any, @UploadedFile() file: Express.Multer.File) {
    console.log(file);
  }
}
