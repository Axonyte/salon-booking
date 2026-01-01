import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

export enum AdminPermission {
    DASHBOARD = 'dashboard',
    BRANCHES = 'branches',
    SERVICES = 'services',
    PACKAGES = 'packages',
    BARBERS = 'barbers',
    BOOKINGS = 'bookings',
    ADMINS = 'admins',
    SUPER_ADMINS = 'super_admins',
    REPORTS = 'reports',
    SETTINGS = 'settings',
    GALLERY = 'gallery',
    INVOICES = 'invoices',
    NOTIFICATIONS = 'notifications'
}

@Schema({ timestamps: true })
export class Admin extends Document {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true, enum: AdminRole })
    role: AdminRole;

    @Prop({ required: true })
    name: string;

    @Prop({ type: String, default: null })
    avatar?: string;

    @Prop({ type: String, default: null })
    branch_id?: string; // Using snake_case for consistency in salon-service

    @Prop({ type: [String], default: [] })
    permissions: string[];

    @Prop({ default: true })
    isActive: boolean;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
