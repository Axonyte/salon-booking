import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class BranchAccessSecret extends Document {
    @Prop({ required: true, unique: true })
    secretToken: string;

    @Prop({ required: true })
    branchId: string;

    @Prop({ required: true })
    superAdminId: string;

    @Prop({ required: true })
    expiresAt: Date;

    @Prop({ default: false })
    isUsed: boolean;
}

export const BranchAccessSecretSchema = SchemaFactory.createForClass(BranchAccessSecret);

// Add index for auto-deletion of expired tokens if desired,
// or just keep it simple for now as requested.
