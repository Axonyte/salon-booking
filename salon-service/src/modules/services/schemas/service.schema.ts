import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Service extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ type: String, default: '' })
    description: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    duration: number; // Duration in minutes

    @Prop({ default: false })
    isGlobal: boolean;

    @Prop({ type: String, default: null })
    branchId?: string;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);
