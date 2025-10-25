import { InjectModel } from '@nestjs/mongoose';
import { CreateCategorisDto } from './dto/create-categoris.dto';
import { UpdateCategorisDto } from './dto/update-categoris.dto';
import { Categoris } from './schema/categori.schema';
import mongoose, { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';
import aqp from 'api-query-params';

@Injectable()
export class CategorisService {
  constructor(
    @InjectModel(Categoris.name)
    private categoriModal: Model<Categoris>,
  ) {}

  isNameExist = async (name: string) => {
    const categori = await this.categoriModal.exists({ name });
    if (categori) return true;
    return false;
  };
  async create(createCategorisDto: CreateCategorisDto) {
    const { name } = createCategorisDto;

    const nameExist = await this.isNameExist(name);
    if (nameExist) {
      throw new Error('Name đã tồn tại');
    }
    const categori = await this.categoriModal.create({
      name,
    });
    return {
      id: categori._id,
      name: categori.name,
    };
  }

  async findAll(query: string, current: number, pageSize: number) {
    const { filter, sort, limit } = aqp(query);

    if (filter.current) delete filter.current;
    if (filter.pageSize) delete filter.pageSize;

    if (!current) current = 1;
    if (!pageSize) pageSize = 10;

    const totalItems = (await this.categoriModal.find(filter)).length;
    const totalPage = Math.ceil(totalItems / pageSize);
    const skip = (current - 1) * pageSize;

    const result = await this.categoriModal
      .find(filter)
      .limit(limit)
      .skip(skip)
      .sort(sort as any);
    return {
      meta: {
        current: current,
        pageSize: pageSize,
        total: totalItems,
        page: totalPage,
      },
      result,
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} categoris`;
  }

  async update(updateCategorisDto: UpdateCategorisDto) {
    return await this.categoriModal.updateOne(
      { _id: updateCategorisDto._id },
      { ...updateCategorisDto },
    );
  }

  async remove(_id: string) {
    if (mongoose.isValidObjectId(_id)) {
      return await this.categoriModal.deleteOne({ _id });
    } else {
      throw new Error('Invalid ID format');
    }
  }

  async searchCategoris(search: string, limit: number = 10) {
    if (!search || search.trim() === '') {
      throw new Error('Vui lòng nhập đúng định dạng');
    }

    const searchRegex = { $regex: search.trim(), $options: 'i' };

    const categoris = await this.categoriModal
      .find({ name: searchRegex })
      .select('_id name')
      .limit(limit)
      .sort({ name: 1 });

    return categoris.map((categori) => ({
      _id: categori._id,
      name: categori.name,
    }));
  }
}
