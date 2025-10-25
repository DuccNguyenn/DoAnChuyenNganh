import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ProductDocument = HydratedDocument<Products>;

@Schema({ timestamps: true })
export class Products {
  @Prop({ type: Types.ObjectId, ref: 'Categoris' })
  categori: Types.ObjectId;

  @Prop()
  name: string;

  @Prop()
  image: string;

  @Prop()
  price: number;

  @Prop()
  quantity: number;

  @Prop()
  description: string;
}
export const ProductSchema = SchemaFactory.createForClass(Products);
