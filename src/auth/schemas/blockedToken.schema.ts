import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema({ timestamps: true })
export class BlockedToken {
  @ApiProperty({
    description: 'The blocked JWT token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @Prop({ required: true })
  token: string;

  @ApiProperty({
    description: 'Type of token (access or refresh)',
    example: 'refresh',
    enum: ['access', 'refresh'],
  })
  @Prop({ required: true, enum: ['access', 'refresh'], default: 'refresh' })
  type: string;

  @ApiProperty({
    description: 'User ID associated with the token',
    example: '507f1f77bcf86cd799439011',
    required: false,
  })
  @Prop({ type: Types.ObjectId, ref: 'User', required: false })
  userId?: Types.ObjectId;

  @ApiProperty({
    description: 'Token expiration timestamp',
    example: '2025-01-10T10:45:00.000Z',
  })
  @Prop({ required: true })
  expiresAt: Date;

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

export type BlockedTokenDocument = BlockedToken & Document;

export const BlockedTokenSchema = SchemaFactory.createForClass(BlockedToken);

BlockedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
