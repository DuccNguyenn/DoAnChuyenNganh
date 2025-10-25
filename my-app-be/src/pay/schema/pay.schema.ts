import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {  HydratedDocument} from 'mongoose';

export type PayDocument = HydratedDocument<Pay>

@Schema({timestamps: true})
export class Pay {
    @Prop()
    method : string
}

export const PaySchema = SchemaFactory.createForClass(Pay)