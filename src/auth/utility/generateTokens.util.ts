import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import { AuthDocument } from '../schemas/auth.schema';
import * as bcrypt from 'bcrypt';

export async function generateTokens(
  jwtService: JwtService,
  user: AuthDocument,
  userModel: Model<AuthDocument>,
) {
  const payload = { id: user._id.toString(), email: user.email };

  const accessToken = await jwtService.signAsync(payload, {
    expiresIn: process.env.JWT_ACCESS_EXPIRATION || '10m',
  });

  const refreshToken = await jwtService.signAsync(payload, {
    expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
  });

  const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
  user.refreshToken = hashedRefreshToken;
  await user.save();

  return { accessToken,refreshToken };
}
