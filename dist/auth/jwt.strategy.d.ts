import { Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private userRepo;
    constructor(userRepo: Repository<User>);
    validate(payload: any): Promise<{
        id: number;
        userId: number;
        username: string;
        email: string;
        role: string;
        fullName: string;
        avatarUrl: string;
    }>;
}
export {};
