import { Injectable } from '@nestjs/common';
import { CreatePayDto } from './dto/create-pay.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Pay } from './schema/pay.schema';
import { Model } from 'mongoose';

@Injectable()
export class PayService {
  constructor(
    @InjectModel(Pay.name)
    private payModal: Model<Pay>
  ) {}

  async create(createPayDto: CreatePayDto) {
    const {method} = createPayDto
    const pay = await this.payModal.create({
      method
    })
    return pay
  }

  async findAll() {
    const pay = await this.payModal.find().populate('method')
    return pay
  }
}
