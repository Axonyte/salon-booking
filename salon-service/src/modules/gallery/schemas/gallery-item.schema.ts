import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
    timestamps: true,
    toJSON: {
        virtuals: true,
        versionKey: false,
        transform: function (doc, ret) {
            delete (ret as any)._id;
            return ret;
        }
    }
})
export class GalleryItem extends Document {
    @Prop({ required: false })
    branchId?: string;

    @Prop({ required: false })
    barberId?: string;

    @Prop({ required: true })
    imageKey: string;

    @Prop({ default: 0 })
    order: number;
}

export const GalleryItemSchema = SchemaFactory.createForClass(GalleryItem);
