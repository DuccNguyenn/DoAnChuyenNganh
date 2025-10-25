import {ConnectedSocket,MessageBody,OnGatewayConnection,OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class CommentsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;
  constructor(private readonly commentsService: CommentsService) {}
  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }
  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }
  @SubscribeMessage('joinProductRoom')
  handleJoin(client: Socket, productId: string) {
    client.join(`product-${productId}`);
    return { event: 'joinProductRoom', data: { productId } };
  }
  @SubscribeMessage('leaveProductRoom')
  handleleave(client: Socket, productId: string) {
    client.leave(`product-${productId}`);
    return { event: 'leaveProductRoom', data: { productId } };
  }

  @SubscribeMessage('createComment')
  async handleCreateComment(
    client: Socket,
    createCommentDto: CreateCommentDto,
  ) {
    try {
      const createcomment = await this.commentsService.create(createCommentDto);
      this.server
        .to(`product-${createCommentDto.productId}`)
        .emit('newComment', createcomment);
      return {
        message: 'Bình luận thành công',
      };
    } catch (error) {
      client.emit('error', { message: 'Lỗi tạo bình luận' });
      throw error;
    }
  }

  @SubscribeMessage('getComment')
  async handleGetComment(
    @MessageBody() productId: string,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const getcomments = await this.commentsService.findByProduct(productId);

      // Gửi response trực tiếp cho client đang request
      client.emit('getComment', { data: getcomments });

      // Broadcast cho tất cả client trong room
      client.to(productId).emit('getComment', { data: getcomments });
    } catch (error) {
      console.error('Error getting comments:', error); // Thêm log
      client.emit('error', { message: 'Lỗi lấy bình luận' });
    }
  }

  @SubscribeMessage('updateComment')
  async handleUpdateComment(
    client: Socket,
    updateCommentDto: UpdateCommentDto,
  ) {
    try {
      const updatecomment = await this.commentsService.update(updateCommentDto);
      this.server
        .to(`product-${updateCommentDto._id}`)
        .emit('commentUpdate', updatecomment);
      return updatecomment;
    } catch (error) {
      client.emit('error', { message: 'Lỗi cập nhập bình luận' });
      throw error;
    }
  }

  @SubscribeMessage('deleteComment')
  async handleDeleteComment(client: Socket, commentId: string) {
    try {
      await this.commentsService.remove(commentId);
      this.server.to(`product-${commentId}`).emit('commentDelete', commentId);
    } catch (error) {
      client.emit('error', { message: 'Lỗi' });
      throw error;
    }
  }
}
