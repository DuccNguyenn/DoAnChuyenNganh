import { GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Products } from 'src/products/schema/product.schema';

@Injectable()
export class ChatbotService {
  private genAI: GoogleGenerativeAI;

  constructor(
    @InjectModel(Products.name)
    private productsModel: Model<Products>,
  ) {
    this.genAI = new GoogleGenerativeAI(
      'AIzaSyDHFls1Loeb8Vk3iMPyHp53Lacp29d9Hz0',
    );
  }
  async ask(question: string) {
    const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const allProduict = await this.productsModel.find();
    const productData = allProduict.map((p) => ({
      name: p.name,
      price: p.price,
      quantity: p.quantity,
      description: p.description,
      category: p.categori,
    }));
    const promt = `
        Bạn là trợ lý AI của cửa hàng Green Grocer...
        Nhiệm vụ của bạn là trả lời câu hỏi của khách hàng.

        Đây là dữ liệu sản phẩm (bao gồm tên, giá, số lượng,mô tả và danh mục):
        ${JSON.stringify(productData)}

        Hãy đọc kỹ mô tả (description) để trả lời các câu hỏi về đặc tính sản phẩm.
        ...
        "${question}"`;

    const result = await model.generateContent(promt);
    const respone = await result.response;
    const text = respone.text();
    return { answer: text };
  }
}
