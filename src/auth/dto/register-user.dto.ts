import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterUserDto {
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
  @IsNotEmpty({ message: 'E-posta alanı boş bırakılamaz.' })
  email: string;

  @IsNotEmpty({ message: 'Parola alanı boş bırakılamaz.' })
  @MinLength(6, { message: 'Parola en az 6 karakter olmalıdır.' })
  password: string;
}