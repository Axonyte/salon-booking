import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
export class BookingService {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Service', required: true })
    service_id: MongooseSchema.Types.ObjectId;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    duration_minutes: number;
}

@Schema({ _id: false })
export class BookingPackage {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Package', required: true })
    package_id: MongooseSchema.Types.ObjectId;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    duration_minutes: number;
}

@Schema({ _id: false })
export class ReassignHistory {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    old_barber_id: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    new_barber_id: MongooseSchema.Types.ObjectId;

    @Prop()
    note: string;

    @Prop({ default: Date.now })
    timestamp: Date;
}

@Schema({ _id: false })
export class RescheduleHistory {
    @Prop({ required: true })
    old_date: Date;

    @Prop({ required: true })
    old_start_time: string;

    @Prop({ required: true })
    old_end_time: string;

    @Prop({ required: true })
    new_date: Date;

    @Prop({ required: true })
    new_start_time: string;

    @Prop({ required: true })
    new_end_time: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    barber_id: MongooseSchema.Types.ObjectId;

    @Prop()
    note: string;

    @Prop({ default: Date.now })
    timestamp: Date;
}

@Schema({ timestamps: true })
export class Booking extends Document {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Customer', required: true })
    customer_id: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', required: true })
    branch_id: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    barber_id: MongooseSchema.Types.ObjectId;

    @Prop({ type: [BookingService], default: [] })
    services: BookingService[];

    @Prop({ type: [BookingPackage], default: [] })
    packages: BookingPackage[];

    @Prop({ required: true })
    booking_date: Date;

    @Prop({ required: true })
    start_time: string;

    @Prop({ required: true })
    end_time: string;

    @Prop({ required: true })
    total_duration: number;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Payment' })
    payment_id: MongooseSchema.Types.ObjectId;

    @Prop({ required: true, enum: ['confirmed', 'start', 'completed', 'paid', 'cancelled'], default: 'confirmed' })
    booking_status: string;

    @Prop()
    notes: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Invoice' })
    invoice_id: MongooseSchema.Types.ObjectId;

    @Prop({ type: [ReassignHistory], default: [] })
    reassign_history: ReassignHistory[];

    @Prop({ type: [RescheduleHistory], default: [] })
    reschedule_history: RescheduleHistory[];
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
