import {
  Controller,Get,Post,Body,Patch,Param,Delete,Query,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Public } from 'src/auths/decorator/customize';
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}
  @Public()
  @Post()
  async create(@Body() createCommentDto: CreateCommentDto) {
    const data = await this.commentsService.create(createCommentDto);
    return {
      statusCode: 200,
      message: 'Bình luận thành công',
      data: data,
    };
  }
  @Public()
  @Get(':id')
  async findByProduct(@Param('id') id: string) {
    const data = await this.commentsService.findByProduct(id);
    return data;
  }
  @Public()
  @Get()
  async findAll() {
    const data = await this.commentsService.findAll();
    return data;
  }
  @Public()
  @Get('search')
  async search(
    @Query('q') search: string,
    @Query('limit') limit: string = '10',
  ) {
    const data = await this.commentsService.searchComments(
      search,
      parseInt(limit),
    );
    return {
      statusCode: 200,
      message: 'Tìm kiếm bình luận thành công',
      data: data,
    };
  }
  @Public()
  @Patch()
  update(@Body() updateCommentDto: UpdateCommentDto) {
    return this.commentsService.update(updateCommentDto);
  }
  @Public()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.commentsService.remove(id);
  }
}
