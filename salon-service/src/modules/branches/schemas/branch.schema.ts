import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class WorkingHours {
    @Prop({ required: true })
    day: string;

    @Prop({ required: true, default: '09:00 AM' })
    open: string;

    @Prop({ required: true, default: '10:00 PM' })
    close: string;

    @Prop({ default: false })
    closed: boolean;
}

@Schema({
    timestamps: true,
    toJSON: {
        virtuals: true,
        versionKey: false,
        transform: function (doc, ret) {
            (ret as any).id = (ret as any)._id?.toString();
            delete (ret as any)._id;
            return ret;
        }
    }
})
export class Branch extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    address: string;

    @Prop({ required: true })
    phone: string;

    @Prop({ type: String, default: null })
    mapsUrl?: string;

    /** Storage key for branch cover / listing image (signed URL when displayed) */
    @Prop({ type: String, default: null })
    coverImageKey?: string | null;

    @Prop({ default: true })
    isOpen: boolean;

    @Prop({
        type: [WorkingHours],
        default: [
            { day: 'Monday', open: '09:00 AM', close: '10:00 PM', closed: false },
            { day: 'Tuesday', open: '09:00 AM', close: '10:00 PM', closed: false },
            { day: 'Wednesday', open: '09:00 AM', close: '10:00 PM', closed: false },
            { day: 'Thursday', open: '09:00 AM', close: '10:00 PM', closed: false },
            { day: 'Friday', open: '01:00 PM', close: '11:00 PM', closed: false },
            { day: 'Saturday', open: '09:00 AM', close: '11:00 PM', closed: false },
            { day: 'Sunday', open: '09:00 AM', close: '09:00 PM', closed: false },
        ]
    })
    workingHours: WorkingHours[];

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ type: Object, default: {} })
    metadata: any;
}

export const BranchSchema = SchemaFactory.createForClass(Branch);
