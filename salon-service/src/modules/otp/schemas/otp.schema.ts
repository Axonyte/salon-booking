import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Otp extends Document {
    @Prop({ required: true })
    email: string;

    @Prop({ required: true })
    code: string;

    @Prop({ required: true, expires: 600 }) // Auto-expire after 10 minutes (600 seconds)
    expiresAt: Date;
}

export const OtpSchema = SchemaFactory.createForClass(Otp);
