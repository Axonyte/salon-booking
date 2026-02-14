import { Controller, Post, Body } from '@nestjs/common';
import { MailService } from './mail.service';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

class SendMailDto {
    @IsEmail()
    @IsNotEmpty()
    to: string;

    @IsString()
    @IsNotEmpty()
    subject: string;

    @IsString()
    @IsNotEmpty()
    html: string;
}

@Controller('mail')
export class MailController {
    constructor(private readonly mailService: MailService) { }

    @Post('send')
    async sendMail(@Body() sendMailDto: SendMailDto) {
        return this.mailService.sendMail(
            sendMailDto.to,
            sendMailDto.subject,
            sendMailDto.html
        );
    }
}
