import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { I18nContext } from '../utils/i18n.context';

@Injectable()
export class LanguageMiddleware implements NestMiddleware {
    use(req: Request, _: Response, next: NextFunction) {
        const customLang = req.headers['x-language'];
        const lang = (customLang && ['en', 'ar'].includes(customLang.toString()))
            ? customLang.toString()
            : 'en';

        req['lang'] = lang;
        I18nContext.setLanguage(lang);
        next();
    }
}


