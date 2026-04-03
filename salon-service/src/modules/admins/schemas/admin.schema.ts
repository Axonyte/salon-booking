import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export enum AdminRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    BRANCH_ADMIN = 'BRANCH_ADMIN',
}

export enum AdminPermission {
    DASHBOARD = 'dashboard',
    BRANCHES = 'branches',
    SERVICES = 'services',
    PACKAGES = 'packages',
    SUPER_ADMINS = 'super_admins',
    BRANCH_MANAGEMENT = 'branch_management',
    BRANCH_ADMINS = 'branch_admins',
    BOOKINGS = 'bookings',
    INVOICES = 'invoices',
    REPORTS = 'reports'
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

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', default: null })
    branchId?: MongooseSchema.Types.ObjectId;

    @Prop({ type: [String], default: [] })
    permissions: string[];

    @Prop({ default: true })
    isActive: boolean;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
