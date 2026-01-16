import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from 'src/entities/user.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(UserPathProgress)
    private pathProgressRepo: Repository<UserPathProgress>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // Check if username already exists
    const existingUser = await this.userRepo.findOne({
      where: [
        { username: dto.username },
        { email: dto.email },
      ],
    });

    if (existingUser) {
      if (existingUser.username === dto.username) {
        throw new ConflictException('Username already exists');
      }
      if (existingUser.email === dto.email) {
        throw new ConflictException('Email already exists');
      }
    }

    // Hash password
    const password_hash = await bcrypt.hash(dto.password, 10);

    // Create user
    const user = this.userRepo.create({
      username: dto.username,
      email: dto.email,
      password_hash,
      full_name: dto.full_name || null,
      total_xp: 0,
      hint_points: 0,
      is_active: true,
    });

    try {
      await this.userRepo.save(user);
    } catch (error) {
      throw new BadRequestException('Failed to create user');
    }

    // Generate JWT token
    const token = this.jwtService.sign({
      userId: user.user_id,
      username: user.username,
    });

    return {
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: {
          id: user.user_id,
          username: user.username,
          role: user.role,
          email: user.email,
          fullName: user.full_name,
          totalXp: user.total_xp,
          hintPoints: user.hint_points,
        },
        hasPath: false,
      },
    };
  }

  async login(dto: LoginDto) {
    // Find user by username
    const user = await this.userRepo.findOne({
      where: { username: dto.username },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // Check if user is active
    if (!user.is_active) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // Update last login
    user.last_login = new Date();
    await this.userRepo.save(user);

    // Check if user has any learning path progress
    const pathProgress = await this.pathProgressRepo.findOne({
      where: { user_id: user.user_id },
    });

    // Generate JWT token
    const token = this.jwtService.sign({
      userId: user.user_id,
      username: user.username,
      role: user.role
    });

    return {
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.user_id,
          username: user.username,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          avatarUrl: user.avatar_url,
          totalXp: user.total_xp,
          hintPoints: user.hint_points,
          lastLogin: user.last_login,
        },
        hasPath: !!pathProgress,
      },
    };
  }

  async validateUser(userId: number): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { user_id: userId, is_active: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }
}