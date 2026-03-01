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
            if (ret.branchId && typeof ret.branchId === 'object') {
                ret.branchId = ret.branchId.toString();
            }
            return ret;
        }
    },
    toObject: { virtuals: true }
})
export class Barber extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true, select: false })
    password: string;

    @Prop()
    phone?: string;

    @Prop()
    specialization?: string;

    @Prop()
    avatar?: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', required: false })
    branchId?: MongooseSchema.Types.ObjectId;

    @Prop()
    bio?: string;

    @Prop()
    experience?: string;

    @Prop({ type: [String], default: [] })
    services: string[];

    @Prop({ type: [String], default: [] })
    gallery: string[];

    @Prop({ type: Object })
    workingHours?: Record<string, any>;

    @Prop({ default: 'active', enum: ['active', 'inactive', 'on_leave'] })
    status: string;

    @Prop({ default: false })
    isOnboarded: boolean;

    @Prop({ default: 1 })
    onboardingStep: number;
}

export const BarberSchema = SchemaFactory.createForClass(Barber);
