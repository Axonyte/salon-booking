import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
    private transporter: nodemailer.Transporter;
    private readonly logger = new Logger(MailService.name);

    constructor(private configService: ConfigService) {
        this.transporter = nodemailer.createTransport({
            host: this.configService.get<string>('NODE_MAILER_HOST'),
            port: this.configService.get<number>('NODE_MAILER_PORT'),
            secure: false, // true for 465, false for other ports
            auth: {
                user: this.configService.get<string>('NODE_MAILER_USER'),
                pass: this.configService.get<string>('NODE_MAILER_PASS'),
            },
        });
    }

    async sendMail(to: string, subject: string, html: string): Promise<any> {
        try {
            const info = await this.transporter.sendMail({
                from: `"Salon Service" <${this.configService.get<string>('NODE_MAILER_USER')}>`,
                to,
                subject,
                html,
            });
            this.logger.log(`Email sent: ${info.messageId}`);
            return info;
        } catch (error) {
            this.logger.error(`Error sending email: ${error.message}`);
            throw error;
        }
    }
}
