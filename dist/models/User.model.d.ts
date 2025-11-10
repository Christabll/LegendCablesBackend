export interface User {
    id: number;
    phone_number: string;
    created_at: Date;
    updated_at: Date;
}
export interface CreateUserDto {
    phoneNumber: string;
}
export declare class UserModel {
    static create(data: CreateUserDto): Promise<User>;
    static findByPhoneNumber(phoneNumber: string): Promise<User | null>;
    static findById(id: number): Promise<User | null>;
    static getAll(limit?: number, offset?: number): Promise<User[]>;
    static delete(id: number): Promise<boolean>;
}
//# sourceMappingURL=User.model.d.ts.map