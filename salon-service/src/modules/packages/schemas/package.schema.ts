import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Package extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ type: String, default: '' })
    description: string;

    @Prop({ required: true })
    price: number;

    @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Service' }], default: [] })
    services: MongooseSchema.Types.ObjectId[];

    @Prop({ default: false })
    isGlobal: boolean;

    @Prop({ type: String, default: null })
    branchId?: string;
}

export const PackageSchema = SchemaFactory.createForClass(Package);
