import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
export class BookingService {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Service', required: true })
    serviceId: MongooseSchema.Types.ObjectId;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    durationMinutes: number;
}

@Schema({ _id: false })
export class BookingPackage {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Package', required: true })
    packageId: MongooseSchema.Types.ObjectId;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    durationMinutes: number;
}

@Schema({ _id: false })
export class ReassignHistory {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    oldBarberId: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    newBarberId: MongooseSchema.Types.ObjectId;

    @Prop()
    note: string;

    @Prop({ default: Date.now })
    timestamp: Date;
}

@Schema({ _id: false })
export class RescheduleHistory {
    @Prop({ required: true })
    oldDate: Date;

    @Prop({ required: true })
    oldStartTime: string;

    @Prop({ required: true })
    oldEndTime: string;

    @Prop({ required: true })
    newDate: Date;

    @Prop({ required: true })
    newStartTime: string;

    @Prop({ required: true })
    newEndTime: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    barberId: MongooseSchema.Types.ObjectId;

    @Prop()
    note: string;

    @Prop({ default: Date.now })
    timestamp: Date;
}

@Schema({ _id: false })
export class Review {
    @Prop({ required: true, min: 0, max: 5 })
    rating: number;

    @Prop()
    note: string;

    @Prop({ default: Date.now })
    timestamp: Date;
}

@Schema({ _id: false })
export class PartyAction {
    @Prop({ enum: ['pending', 'completed', 'cancelled'], default: 'pending' })
    status: string;

    @Prop({ type: Review })
    review?: Review;
}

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
export class Booking extends Document {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Customer', required: true })
    customerId: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', required: true })
    branchId: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Barber', required: true })
    barberId: MongooseSchema.Types.ObjectId;

    @Prop({ type: [BookingService], default: [] })
    services: BookingService[];

    @Prop({ type: [BookingPackage], default: [] })
    packages: BookingPackage[];

    @Prop({ required: true })
    bookingDate: Date;

    @Prop({ required: true })
    startTime: string;

    @Prop({ required: true })
    endTime: string;

    @Prop({ required: true })
    totalDuration: number;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Payment' })
    paymentId: MongooseSchema.Types.ObjectId;

    @Prop({ required: true, enum: ['confirmed', 'start', 'completed', 'paid', 'cancelled'], default: 'confirmed' })
    status: string;

    @Prop({ type: PartyAction, default: { status: 'pending' } })
    barberAction: PartyAction;

    @Prop({ type: PartyAction, default: { status: 'pending' } })
    customerAction: PartyAction;

    @Prop()
    notes: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Invoice' })
    invoiceId: MongooseSchema.Types.ObjectId;

    @Prop({ type: [ReassignHistory], default: [] })
    reassign_history: ReassignHistory[];

    @Prop({ type: [RescheduleHistory], default: [] })
    reschedule_history: RescheduleHistory[];
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
