import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CategoriDocument = HydratedDocument<Categoris>;

@Schema({ timestamps: true })
export class Categoris {
    @Prop()
    name: string;
}
export const CategoriSchema = SchemaFactory.createForClass(Categoris);