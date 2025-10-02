import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { confirmPasswordMatch } from 'src/common/customeValidator/confirmPasswordMatch';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    format: 'email',
  })
  @IsEmail({}, { message: 'Email must be valid' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
  
  @ApiProperty({
    description: 'New password (minimum 8 characters)',
    example: 'newPassword123',
    minLength: 8,
  })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password: string;

  @ApiProperty({
    description: 'Confirm new password (must match password)',
    example: 'newPassword123',
    minLength: 8,
  })
  @IsNotEmpty({ message: 'Confirm Password is required' })
  @MinLength(8, {
    message: 'Confirm Password must be at least 8 characters long',
  })
  @confirmPasswordMatch('password', { message: 'Passwords do not match' })
  confirmPassword: string;
}
