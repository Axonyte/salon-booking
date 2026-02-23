import { IsString, IsNotEmpty, IsEmail, IsOptional, Matches } from 'class-validator';
import { REGEX, VALIDATION_MESSAGES } from '../../../common/constants';

export class CustomerLoginDto {
    @IsEmail({}, { message: VALIDATION_MESSAGES.EMAIL })
    @IsNotEmpty({ message: `Email ${VALIDATION_MESSAGES.REQUIRED}` })
    email: string;

    @IsString({ message: `Password ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `Password ${VALIDATION_MESSAGES.REQUIRED}` })
    password: string;
}

export class CustomerRegisterDto {
    @IsString({ message: `Name ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `Name ${VALIDATION_MESSAGES.REQUIRED}` })
    name: string;

    @IsEmail({}, { message: VALIDATION_MESSAGES.EMAIL })
    @IsNotEmpty({ message: `Email ${VALIDATION_MESSAGES.REQUIRED}` })
    email: string;

    @Matches(REGEX.PASSWORD.regex, { message: REGEX.PASSWORD.message })
    @IsNotEmpty({ message: `Password ${VALIDATION_MESSAGES.REQUIRED}` })
    password: string;

    @IsString({ message: `Phone number ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `Phone number ${VALIDATION_MESSAGES.REQUIRED}` })
    phone: string;
}

export class GoogleAuthDto {
    @IsString({ message: `ID Token ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `ID Token ${VALIDATION_MESSAGES.REQUIRED}` })
    idToken: string;
}

export class AppleAuthDto {
    @IsString({ message: `ID Token ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `ID Token ${VALIDATION_MESSAGES.REQUIRED}` })
    idToken: string;

    @IsString({ message: `Name ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsOptional()
    name?: string;  // Apple only sends name on first login
}

export class SetPasswordDto {
    @Matches(REGEX.PASSWORD.regex, { message: REGEX.PASSWORD.message })
    @IsNotEmpty({ message: `Password ${VALIDATION_MESSAGES.REQUIRED}` })
    password: string;
}

export class ChangePasswordDto {
    @IsString()
    @IsNotEmpty()
    currentPassword: string;

    @Matches(REGEX.PASSWORD.regex, { message: REGEX.PASSWORD.message })
    @IsNotEmpty()
    newPassword: string;
}

export class BarberLoginDto {
    @IsEmail({}, { message: VALIDATION_MESSAGES.EMAIL })
    @IsNotEmpty({ message: `Email ${VALIDATION_MESSAGES.REQUIRED}` })
    email: string;

    @IsString({ message: `Password ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `Password ${VALIDATION_MESSAGES.REQUIRED}` })
    password: string;
}

export class BarberRegisterDto {
    @IsString({ message: `Name ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `Name ${VALIDATION_MESSAGES.REQUIRED}` })
    name: string;

    @IsEmail({}, { message: VALIDATION_MESSAGES.EMAIL })
    @IsNotEmpty({ message: `Email ${VALIDATION_MESSAGES.REQUIRED}` })
    email: string;

    @Matches(REGEX.PASSWORD.regex, { message: REGEX.PASSWORD.message })
    @IsNotEmpty({ message: `Password ${VALIDATION_MESSAGES.REQUIRED}` })
    password: string;

    @IsString({ message: `Phone number ${VALIDATION_MESSAGES.MUST_BE_STRING}` })
    @IsNotEmpty({ message: `Phone number ${VALIDATION_MESSAGES.REQUIRED}` })
    phone: string;
}