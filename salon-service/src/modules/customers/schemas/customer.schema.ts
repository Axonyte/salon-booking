import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export interface AuthProvider {
    provider: 'local' | 'google' | 'apple';
    providerId?: string;
    email?: string;
}

@Schema({ timestamps: true })
export class Customer extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: false, select: false })
    password?: string;

    @Prop()
    phone?: string;

    @Prop()
    avatar?: string;

    @Prop({
        type: [{
            provider: { type: String, enum: ['local', 'google', 'apple'] },
            providerId: { type: String },
            email: { type: String }
        }],
        default: []
    })
    authProviders: Types.Array<AuthProvider>;

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ default: false })
    isVerified: boolean;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

