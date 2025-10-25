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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Public } from 'src/auths/decorator/customize';
import { CommentsService } from 'src/comments/comments.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly commentsService: CommentsService,
  ) {}

  @Public()
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Public()
  @Get()
  async findAll(
    @Query() query: string,
    @Query('current') current: number,
    @Query('pageSize') pageSize: number,
  ) {
    return this.usersService.findAll(query, current, pageSize);
  }

  @Public()
  @Get('search')
  async searchUsers(
    @Query('q') searchTerm: string,
    @Query('limit') limit: number = 10,
  ) {
    return this.usersService.searchUsers(searchTerm, limit);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Public()
  @Patch()
  update(@Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(updateUserDto);
  }

  @Public()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Public()
  @Get(':userId/comments')
  async getUserComments(
    @Param('userId') userId: string,
    @Query('search') search: string,
    @Query('limit') limit: string = '10',
  ) {
    const data = await this.commentsService.searchCommentsByUser(
      userId,
      search,
      parseInt(limit),
    );
    return {
      statusCode: 200,
      message: 'Lấy bình luận của user thành công',
      data,
    };
  }
}
