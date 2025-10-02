import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, AuthDocument } from './schemas/auth.schema';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { SignUpDto } from './dto/signup.dto';
import * as bcrypt from 'bcrypt';
import { generateTokens } from './utility/generateTokens.util';
import { SignInDto } from './dto/signin.dto';
import { generateOTP } from './utility/otp.util';
import { OtpDto } from './dto/verifyEmail.dto';
import { ResetPasswordDto } from './dto/resetPassword.dto';
import { ForgotPasswordDto } from './dto/forgotPassword.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import {
  BlockedToken,
  BlockedTokenDocument,
} from './schemas/blockedToken.schema';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<AuthDocument>,
    @InjectModel(BlockedToken.name)
    private blockedTokenModel: Model<BlockedTokenDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async signup(dto: SignUpDto) {
    const existingUser = await this.userModel.findOne({ email: dto.email });
    if (existingUser && existingUser.isEmailConfirmed) {
      throw new BadRequestException('Email already exists');
    }

    if (existingUser && !existingUser.isEmailConfirmed) {
      await this.userModel.deleteOne({ email: dto.email });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const otp = generateOTP();
    const newUser = new this.userModel({
      ...dto,
      password: hashedPassword,
      otp,
      otpExpiry: new Date(Date.now() + 10 * 60 * 1000),
    });
    console.log(newUser);

    await newUser.save();

    return {
      message: 'User registered successfully. Please verify your email.',
      data: { otp },
    };
  }

  async verifyEmail(dto: OtpDto) {
    const { email, otp } = dto;
    console.log(otp);

    const user = await this.userModel
      .findOne({ email })
      .select('+otp +otpExpiry');
    console.log(user?.otp);

    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (user.isEmailConfirmed) {
      throw new BadRequestException('Email is already verified');
    }
    if (!user.otpExpiry || user.otp !== otp || user.otpExpiry < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }
    user.isEmailConfirmed = true;
    user.otp = undefined;
    user.otpExpiry = undefined;

    await user.save();

    const { accessToken, refreshToken } = await generateTokens(
      this.jwtService,
      user,
      this.userModel,
    );

    return {
      message: 'Email verified successfully',
      data: { accessToken, refreshToken },
    };
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId).select('-password');
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return {
      message: 'User profile fetched successfully',
      data: user,
    };
  }

  async signin(dto: SignInDto) {
    const user = await this.userModel
      .findOne({ email: dto.email })
      .select('+password');

    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid email or password');
    }

    const { accessToken, refreshToken } = await generateTokens(
      this.jwtService,
      user,
      this.userModel,
    );

    return {
      message: 'User signed in successfully',
      data: { accessToken, refreshToken },
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const { email } = dto;
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new BadRequestException('User not found');
    } else if (!user.isEmailConfirmed) {
      throw new BadRequestException('Email is not verified');
    }
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    return {
      message: 'OTP sent to email',
      data: { otp },
    };
  }
  async forgotPasswordVerify(dto: OtpDto) {
    const { email, otp } = dto;
    const user = await this.userModel
      .findOne({ email })
      .select('+otp +otpExpiry');
    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();
    return {
      message: 'OTP verified successfully',
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { email, password, confirmPassword } = dto;
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    await user.save();
    return {
      message: 'Password reset successfully',
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const { currentPassword, newPassword, confirmPassword } = dto;
    const user = await this.userModel.findById(userId).select('+password');
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    return {
      message: 'Password changed successfully',
    };
  }

  async signout(userId: string, accessToken: string) {
    const user = await this.userModel.findById(userId).select('+refreshToken');
    if (!user) throw new BadRequestException('User not found');

    // Remove refresh token
    if (user?.refreshToken) {
      user.refreshToken = undefined;
    }
    await user.save();

    await this.blockedTokenModel.create({
      token: accessToken,
      type: 'access',
      userId: user._id,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    return { message: 'Signed out successfully' };
  }

  async refreshAccessToken(dto: { refreshToken: string }) {
    const { refreshToken } = dto;

    // 1️⃣ Verify refresh token
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('SECRET_KEY'),
      });
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // 2️⃣ Find user by ID from payload
    const user = await this.userModel
      .findById(payload.id)
      .select('+refreshToken');
    if (!user) throw new BadRequestException('User not found');

    if (!user.refreshToken) {
      throw new BadRequestException('Please sign in first');
    }

    // 3️⃣ Check if refresh token is blacklisted
    const isBlocked = await this.blockedTokenModel.findOne({
      token: refreshToken,
      type: 'refresh',
    });
    if (isBlocked) throw new UnauthorizedException('Refresh token is blocked');

    // 4️⃣ Validate hashed refresh token in DB
    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );
    if (!isRefreshTokenValid) {
      throw new BadRequestException(
        'Invalid refresh token. Please sign in again',
      );
    }

    // 5️⃣ Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = await generateTokens(
      this.jwtService,
      user,
      this.userModel,
    );

    // 6️⃣ Blacklist old refresh token
    await this.blockedTokenModel.create({
      token: refreshToken,
      type: 'refresh',
      userId: user._id,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    // 7️⃣ Save new refresh token hash in DB
    user.refreshToken = await bcrypt.hash(newRefreshToken, 10);
    await user.save();

    return {
      message: 'Access token refreshed successfully',
      data: { accessToken, refreshToken: newRefreshToken },
    };
  }
}
