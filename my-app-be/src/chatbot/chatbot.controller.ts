import { Controller, Post, Body } from '@nestjs/common';
import { ChatbotService } from './chatbot.service';
import { Public } from 'src/auths/decorator/customize';
import { IsNotEmpty, IsString } from 'class-validator';

class AskDTO {
  @IsNotEmpty({ message: 'Câu hỏi không được để trống' })
  @IsString() 
  question: string;
}

@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Public()
  @Post('ask')
  async ask(@Body() askDTO: AskDTO) {
    console.log('Backend đã nhận được DTO:', askDTO);
    const data = await this.chatbotService.ask(askDTO.question)
    return {
      statusCode: 200,
      message: 'Trả lời thành công',
      data: data, 
    };
  }
}
