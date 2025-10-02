import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema({ timestamps: true })
export class User {
  @ApiProperty({
    description: 'User email address (unique)',
    example: 'user@example.com',
  })
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @ApiProperty({
    description: 'User password (hashed)',
    example: '$2b$10$...',
  })
  @Prop({ required: true, select: false })
  password: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    required: false,
  })
  @Prop()
  name?: string;

  @ApiProperty({
    description: 'Email verification status',
    example: false,
    default: false,
  })
  @Prop({ default: false })
  isEmailConfirmed?: boolean;

  @ApiProperty({
    description: 'One-time password for verification',
    example: '123456',
    required: false,
  })
  @Prop({ select: false })
  otp?: string;

  @ApiProperty({
    description: 'OTP expiration timestamp',
    example: '2025-01-10T10:40:00.000Z',
    required: false,
  })
  @Prop({ select: false })
  otpExpiry?: Date;

  @ApiProperty({
    description: 'Hashed refresh token',
    example: '$2b$10$...',
    required: false,
  })
  @Prop({ select: false })
  refreshToken?: string;

  @ApiProperty({
    description: 'Document creation timestamp',
    example: '2025-01-10T10:30:00.000Z',
  })
  createdAt?: Date;

  @ApiProperty({
    description: 'Document last update timestamp',
    example: '2025-01-10T10:30:00.000Z',
  })
  updatedAt?: Date;
}

export type AuthDocument = User & Document & { _id: Types.ObjectId };

export const AuthSchema = SchemaFactory.createForClass(User);
AuthSchema.index({ email: 1 });