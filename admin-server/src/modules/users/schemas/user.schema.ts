import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
    BARBER = 'BARBER',
}

@Schema({ timestamps: true })
export class User extends Document {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true, enum: UserRole })
    role: UserRole;

    @Prop({ required: true })
    name: string;

    @Prop({ type: String, default: null })
    avatar?: string;

    @Prop({ type: String, default: null })
    branchId?: string; // Only for BRANCH_ADMIN
}

export const UserSchema = SchemaFactory.createForClass(User);
