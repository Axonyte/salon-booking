import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({
    timestamps: true,
    toJSON: {
        virtuals: true,
        versionKey: false,
        transform: (doc: any, ret: any) => {
            if (ret._id) {
                ret.id = ret._id.toString();
                delete ret._id;
            }
            return ret;
        }
    },
    toObject: { virtuals: true }
})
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

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ type: String, default: null })
    branchId?: string;
}

export const PackageSchema = SchemaFactory.createForClass(Package);
