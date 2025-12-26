import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Barber extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ type: String, default: null })
    phone?: string;

    @Prop({ type: String, default: 'General' })
    specialization?: string;

    @Prop({ type: String, default: null })
    avatar?: string;

    @Prop({ required: true })
    branchId: string;

    @Prop({ type: String, default: '' })
    bio?: string;

    @Prop({ type: String, default: '0 years' })
    experience?: string;

    @Prop({ type: [String], default: [] })
    services?: string[];

    @Prop({ type: [String], default: [] })
    gallery?: string[];

    @Prop({
        type: {
            start: { type: String, default: '09:00' },
            end: { type: String, default: '18:00' }
        },
        default: { start: '09:00', end: '18:00' }
    })
    workingHours: { start: string; end: string };

    @Prop({ default: 'active', enum: ['active', 'inactive'] })
    status: string;
}

export const BarberSchema = SchemaFactory.createForClass(Barber);
