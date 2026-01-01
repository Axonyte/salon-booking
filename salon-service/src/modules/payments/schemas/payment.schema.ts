import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Payment extends Document {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Booking', required: true })
    booking_id: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Customer', required: true })
    customer_id: MongooseSchema.Types.ObjectId;

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' })
    status: string;

    @Prop({ required: true, enum: ['cash', 'card', 'online'], default: 'cash' })
    method: string;

    @Prop()
    transaction_id?: string;

    @Prop()
    notes?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
