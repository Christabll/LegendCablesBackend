import { User } from '../models/User.model';
export interface LoginResponse {
    user: User;
    token: string;
    refreshToken?: string;
}
export declare class AuthService {
    static generateToken(user: User): string;
    static generateRefreshToken(user: User): string;
    static loginOrCreate(phoneNumber: string): Promise<LoginResponse>;
    static verifyToken(token: string): {
        id: number;
        phoneNumber: string;
    };
    static refreshAccessToken(refreshToken: string): Promise<string>;
}
//# sourceMappingURL=auth.service.d.ts.map