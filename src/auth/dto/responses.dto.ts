import { ApiProperty } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Operation successful' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/signin' })
  path: string;
}

export class TokensDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;
}

export class SignUpResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({
    description: 'Response data containing OTP for email verification',
    example: { otp: '123456' },
  })
  data: { otp: string };

  @ApiProperty({ example: 'User registered successfully. Please verify your email.' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/signup' })
  path: string;
}

export class SignInResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({
    description: 'Response data containing JWT tokens',
    type: TokensDto,
  })
  data: TokensDto;

  @ApiProperty({ example: 'User signed in successfully' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/signin' })
  path: string;
}

export class VerifyEmailResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({
    description: 'Response data containing JWT tokens',
    type: TokensDto,
  })
  data: TokensDto;

  @ApiProperty({ example: 'Email verified successfully' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/verify-email' })
  path: string;
}

export class UserProfileDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: true })
  isEmailConfirmed: boolean;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  updatedAt: string;
}

export class ProfileResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({
    description: 'User profile data',
    type: UserProfileDto,
  })
  data: UserProfileDto;

  @ApiProperty({ example: 'User profile fetched successfully' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/profile' })
  path: string;
}

export class ForgotPasswordResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({
    description: 'Response data containing OTP for password reset',
    example: { otp: '123456' },
  })
  data: { otp: string };

  @ApiProperty({ example: 'OTP sent to email' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/forgot-password' })
  path: string;
}

export class GenericSuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Operation completed successfully' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/endpoint' })
  path: string;
}

export class RefreshTokenResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({
    description: 'Response data containing new JWT tokens',
    type: TokensDto,
  })
  data: TokensDto;

  @ApiProperty({ example: 'Access token refreshed successfully' })
  message: string;

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/refresh-token' })
  path: string;
}

export class ErrorResponseDto {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Validation failed' })
  message: string;

  @ApiProperty({
    description: 'Array of validation errors',
    example: ['Email is required', 'Password must be at least 8 characters'],
    required: false,
  })
  errors?: string[];

  @ApiProperty({ example: '2025-01-10T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/auth/signin' })
  path: string;
}