import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Comments } from './schema/comment.schema';
import { Model } from 'mongoose';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comments.name)
    private commentsModel: Model<Comments>,
  ) {}
  async create(createCommentDto: CreateCommentDto) {
    const comment = await this.commentsModel.create(createCommentDto);
    return await comment.populate([
      { path: 'userId', select: 'name email' },
      { path: 'productId', select: 'name' },
    ]);
  }
  async findByProduct(productId: string) {
    // Kiểm tra xem sản phẩm có bình luận nào không
    const hasComments = await this.commentsModel.exists({ productId });
    if (!hasComments) {
      return {
        statusCode: 400,
        message: 'Sản phẩm chưa có bình luận nào',
        data: null,
      };
    }
    // Nếu có bình luận, lấy danh sách bình luận
    const comments = await this.commentsModel
      .find({ productId })
      .populate([
        { path: 'userId', select: 'name email' },
        { path: 'productId', select: 'name' },
      ])
      .sort({ createdAt: -1 });
    return comments;
  }

  async findAll() {
    const comments = await this.commentsModel
      .find()
      .populate([
        { path: 'userId', select: 'name email' },
        { path: 'productId', select: 'name' },
      ])
      .sort({ creatdAt: -1 });
    return comments;
  }

  async update(updateCommentDto: UpdateCommentDto) {
    const { _id } = updateCommentDto;
    const comment = await this.commentsModel.findById(_id);
    if (!comment) {
      throw new BadRequestException('Không tìm thấy bình luận');
    }
    return await this.commentsModel.updateOne(
      { _id: updateCommentDto._id },
      { ...updateCommentDto },
    );
  }

  async remove(_id: string) {
    const data = await this.commentsModel.deleteOne({ _id });
    return data;
  }

  async searchComments(search: string, limit: number = 10): Promise<any[]> {
    if (!search || search.trim() === '') {
      throw new BadRequestException('Vui lòng nhập đúng định dạng');
    }

    const searchRegex = new RegExp(search.trim(), 'i');

    const comments = await this.commentsModel.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'productId',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$user' },
      { $unwind: '$product' },
      {
        $match: {
          $or: [
            { 'user.name': searchRegex },
            { 'product.name': searchRegex },
            { content: searchRegex },
          ],
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      
    ]);

    return comments;
  }

  async searchCommentsByUser(
    userId: string,
    search: string,
    limit: number = 10
  ): Promise<any[]> {
    if (!userId || !userId.trim()) {
      throw new BadRequestException('Thiếu userId');
    }

    const match: any = { userId: userId };
    const searchRegex = search && search.trim() ? new RegExp(search.trim(), 'i') : null;

    const pipeline: any[] = [
      { $match: match },
      {
        $lookup: {
          from: 'products',
          localField: 'productId',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
    ];

    if (searchRegex) {
      pipeline.push({
        $match: {
          $or: [
            { content: searchRegex },
            { 'product.name': searchRegex },
          ],
        },
      });
    }

    pipeline.push({ $sort: { createdAt: -1 } });
    pipeline.push({ $limit: limit });

    return this.commentsModel.aggregate(pipeline);
  }
}
