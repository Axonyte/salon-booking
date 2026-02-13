import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Otp } from './schemas/otp.schema';

@Injectable()
export class OtpService {
    constructor(@InjectModel(Otp.name) private otpModel: Model<Otp>) { }

    async generate(email: string): Promise<string> {
        // Delete any existing OTPs for this email
        await this.otpModel.deleteMany({ email });

        // Generate 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000).toString();

        // Save to DB (expiresAt is handled by TTL index)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
        await this.otpModel.create({ email, code, expiresAt });

        return code;
    }

    async verify(email: string, code: string): Promise<boolean> {
        const otpRecord = await this.otpModel.findOne({ email, code });

        if (!otpRecord) {
            throw new BadRequestException('Invalid or expired OTP');
        }

        // Delete after successful verification
        await this.otpModel.deleteOne({ _id: otpRecord._id });

        return true;
    }
}
