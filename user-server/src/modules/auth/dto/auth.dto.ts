import { IsString, IsNotEmpty, IsEmail, IsOptional } from 'class-validator';

export class CustomerLoginDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}

export class CustomerRegisterDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsString()
    @IsOptional()
    phone?: string;
}

export class GoogleAuthDto {
    @IsString()
    @IsNotEmpty()
    idToken: string;
}

export class AppleAuthDto {
    @IsString()
    @IsNotEmpty()
    idToken: string;

    @IsString()
    @IsOptional()
    name?: string;  // Apple only sends name on first login
}

export class SetPasswordDto {
    @IsString()
    @IsNotEmpty()
    password: string;
}

export class BarberLoginDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}
