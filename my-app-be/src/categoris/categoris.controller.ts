import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { CategorisService } from './categoris.service';
import { CreateCategorisDto } from './dto/create-categoris.dto';
import { UpdateCategorisDto } from './dto/update-categoris.dto';
import { Public } from 'src/auths/decorator/customize';

@Controller('categoris')
export class CategorisController {
  constructor(private readonly categorisService: CategorisService) {}

  @Public()
  @Post()
  create(@Body() createCategorisDto: CreateCategorisDto) {
    return this.categorisService.create(createCategorisDto);
  }

  @Public()
  @Get()
  findAll(
    @Query() query: string,
    @Query('current') current: number,
    @Query('pageSize') pageSize: number,
  ) {
    return this.categorisService.findAll(query, current, pageSize);
  }

  @Public()
  @Get('search')
  async search(@Query('q') search: string, @Query('limit') limit: number = 10) {
    return this.categorisService.searchCategoris(search, limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categorisService.findOne(+id);
  }

  @Public()
  @Patch(':id')
  update(
    // @Param('id') id: string,
    @Body() updateCategorisDto: UpdateCategorisDto,
  ) {
    return this.categorisService.update(updateCategorisDto);
  }

  @Public()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categorisService.remove(id);
  }
}
