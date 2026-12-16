import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class ProfileDto {
  @Transform(trim)
  @MaxLength(100, { message: 'O nome deve ter no máximo 100 caracteres' })
  @IsNotEmpty({ message: 'Informe o nome' })
  @IsString({ message: 'Informe o nome' })
  name: string;

  @Transform(trim)
  @MaxLength(160, { message: 'O e-mail deve ter no máximo 160 caracteres' })
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;
}

export class CreateUserDto extends ProfileDto {
  @Length(6, 72, { message: 'A senha deve ter entre 6 e 72 caracteres' })
  password: string;
}

export class UpdateUserDto extends ProfileDto {
  @IsOptional()
  @Length(6, 72, { message: 'A senha deve ter entre 6 e 72 caracteres' })
  password?: string;
}
