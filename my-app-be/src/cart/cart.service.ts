import { Injectable } from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Cart } from './schema/cart.schema';
import mongoose, { Model, Types } from 'mongoose';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name)
    private cartModel: Model<Cart>,
  ) {}

  async create(createCartDto: CreateCartDto) {
    const { user, items } = createCartDto;
    const productAdd = items[0];

    let cart = await this.cartModel.findOne({ user });

    if (cart) {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productAdd.product.toString(),
      );

      if (existingItem) {
        existingItem.quantity += productAdd.quantity || 1;
      } else {
        cart.items.push({
          product: new Types.ObjectId(productAdd.product),
          quantity: productAdd.quantity || 1,
        });
      }

      await cart.save();
    } else {
      cart = await this.cartModel.create({
        user,
        items: items.map((item) => ({
          product: new Types.ObjectId(item.product),
          quantity: item.quantity || 1,
        })),
      });
    }

    const populatedCart = await this.cartModel
      .findOne({ user })
      .populate('items.product');

    return {
      user: populatedCart?.user,
      items: populatedCart?.items.map((item: any) => ({
        product: {
          _id: item.product._id,
          name: item.product.name,
          price: item.product.price,
        },
        quantity: item.quantity,
      })),
    };
  }

  async findAll() {
    const result = await this.cartModel.find().populate('items.product');
    return result;
  }

  async findByUser(user: string) {
    const result = await this.cartModel
      .findOne({ user })
      .populate('items.product');

    if (!result) {
      return null;  
    }

    return {
      user: result.user,
      items: result.items.map((item: any) => ({
        product: {
          _id: item.product._id,
          image : item.product.image,
          name: item.product.name,
          price: item.product.price,
        },
        quantity: item.quantity,
      })),
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} cart`;
  }

  update(id: number, updateCartDto: UpdateCartDto) {
    return `This action updates a #${id} cart`;
  }

  async remove(_id: string) {
    if (mongoose.isValidObjectId(_id)) {
      return await this.cartModel.deleteOne({ _id });
    } else {
      throw new Error('Invalid ID format');
    }
  }

  async removeProduct(userId: string, productId: string) {
    if (
      !mongoose.isValidObjectId(userId) ||
      !mongoose.isValidObjectId(productId)
    ) {
      throw new Error('Invalid ID format');
    }

    const cart = await this.cartModel.findOne({ user: userId });
    if (!cart) {
      throw new Error('Cart not found');
    }
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );

    await cart.save();
    const updatedCart = await this.cartModel
      .findOne({ user: userId })
      .populate('items.product');
    return {
      user: updatedCart?.user,
      items: updatedCart?.items.map((item: any) => ({
        product: {
          _id: item.product._id,
          name: item.product.name,
          price: item.product.price,
        },
        quantity: item.quantity,
      })),
    };
  }
}
