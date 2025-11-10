export interface Scan {
    id: number;
    logged_in_phone: string;
    scanned_phone: string;
    scanned_at: Date;
}
export interface CreateScanDto {
    loggedInPhone: string;
    scannedPhone: string;
}
export interface ScanFilters {
    loggedInPhone?: string;
    scannedPhone?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
}
export declare class ScanModel {
    static create(data: CreateScanDto): Promise<Scan>;
    static findById(id: number): Promise<Scan | null>;
    static findByUser(phoneNumber: string, limit?: number, offset?: number): Promise<Scan[]>;
    static findWithFilters(filters: ScanFilters): Promise<Scan[]>;
    static countByUser(phoneNumber: string): Promise<number>;
    static getStatsByUser(phoneNumber: string): Promise<any>;
    static delete(id: number): Promise<boolean>;
}
//# sourceMappingURL=Scan.model.d.ts.map