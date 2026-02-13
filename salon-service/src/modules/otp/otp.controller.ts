import { Controller, Post, Body } from '@nestjs/common';
import { OtpService } from './otp.service';
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

class GenerateOtpDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;
}

class VerifyOtpDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    @Length(6, 6)
    code: string;
}

@Controller('otp')
export class OtpController {
    constructor(private readonly otpService: OtpService) { }

    @Post('generate')
    async generate(@Body() generateOtpDto: GenerateOtpDto) {
        const code = await this.otpService.generate(generateOtpDto.email);
        return { code };
    }

    @Post('verify')
    async verify(@Body() verifyOtpDto: VerifyOtpDto) {
        await this.otpService.verify(verifyOtpDto.email, verifyOtpDto.code);
        return { message: 'OTP verified successfully' };
    }
}
