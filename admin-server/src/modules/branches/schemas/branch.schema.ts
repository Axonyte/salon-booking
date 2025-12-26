import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Branch extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    location: string;

    @Prop({ required: true })
    contactNumber: string;

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ type: Object, default: {} })
    metadata: any;
}

export const BranchSchema = SchemaFactory.createForClass(Branch);
