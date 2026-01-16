import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key',
    });
  }

  async validate(payload: any) {
    const user = await this.userRepo.findOne({
      where: { user_id: payload.userId, is_active: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // ✅ Return đầy đủ thông tin user
    return {
      id: user.user_id,
      userId: user.user_id,      // backward compatibility
      username: user.username,
      email: user.email,
      role: user.role,            // ← QUAN TRỌNG: AdminGuard cần field này
      fullName: user.full_name,
      avatarUrl: user.avatar_url,
    };
  }
}