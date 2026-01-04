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
export class Payment extends Document {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Booking', required: true })
    bookingId: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Customer', required: true })
    customerId: MongooseSchema.Types.ObjectId;

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' })
    status: string;

    @Prop({ required: true, enum: ['cash', 'card', 'online'], default: 'cash' })
    method: string;

    @Prop()
    transactionId?: string;

    @Prop()
    notes?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
