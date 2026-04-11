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

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ type: String, required: true })
    branchId: string;

    /** R2/storage key for package image or icon */
    @Prop({ type: String, default: '' })
    imageKey: string;
}

export const PackageSchema = SchemaFactory.createForClass(Package);
