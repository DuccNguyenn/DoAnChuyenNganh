import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Products } from './schema/product.schema';
import mongoose, { Model } from 'mongoose';
import aqp from 'api-query-params';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Products.name)
    private productModal: Model<Products>,
  ) {}
  async isNameExist(name: string) {
    const product = await this.productModal.exists({ name });
    if (product) return true;
    return false;
  }
  async create(createProductDto: CreateProductDto) {
    const { name, image, price, quantity, description, categori } =
      createProductDto;

    const nameExist = await this.isNameExist(name);
    if (nameExist) {
      throw new Error('Name đã tồn tại');
    }

    const product = await this.productModal.create({
      categori,
      name,
      image,
      price,
      quantity,
      description,
    });

    return {
      id: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: product.quantity,
      description: product.description,
      categori: product.categori,
    };
  }

  async searchProduct(search: string, limit: number = 10) {
    if (!search || search.trim() === '') {
      throw new BadRequestException('Vui lòng nhập đúng định dạng');
    }

    const searchRegex = { $regex: search.trim(), $options: 'i' };

    const products = await this.productModal
      .find({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          // Thêm các trường khác nếu muốn
        ],
      })
      .select('_id name image price quantity description categori')
      .limit(limit)
      .sort({ name: 1 })
      .populate('categori', 'name');

    return products.map((product) => ({
      _id: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: product.quantity,
      description: product.description,
      categori: product.categori,
    }));
  }

  async findAll(query: string, current: number, pageSize: number) {
    const { filter, sort, limit } = aqp(query);

    if (filter.current) delete filter.current;
    if (filter.pageSize) delete filter.pageSize;

    if (filter.search) {
      filter.name = { $regex: filter.search, $options: 'i' };
      delete filter.search;
    }

    if (!current) current = 1;
    if (!pageSize) pageSize = 10;

    const totalItems = (await this.productModal.find(filter)).length;
    const totalPage = Math.ceil(totalItems / pageSize);
    const skip = (current - 1) * pageSize;

    const result = await this.productModal
      .find(filter)
      .limit(limit)
      .skip(skip)
      .sort(sort as any)
      .populate('categori', 'name');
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

  async findOne(_id: string) {
    if (!mongoose.isValidObjectId(_id)) {
      throw new Error('Invalid ID format');
    }
    const product = await this.productModal
      .findById(_id)
      .populate('categori', 'name');
    if (!product) {
      throw new Error('Product not found');
    }
    return {
      id: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: product.quantity,
      description: product.description,
      categori: product.categori,
    };
  }

  async update(updateProductDto: UpdateProductDto) {
    return await this.productModal.updateOne(
      { _id: updateProductDto._id },
      { ...updateProductDto },
    );
  }

  async remove(_id: string) {
    if (mongoose.isValidObjectId(_id)) {
      return await this.productModal.deleteOne({ _id });
    } else {
      throw new Error('Invalid ID format');
    }
  }
}
