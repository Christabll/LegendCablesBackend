import { CreateScanDto, ScanFilters, Scan } from '../models/Scan.model';
export declare class ScanService {
    static recordScan(data: CreateScanDto): Promise<Scan>;
    static getUserScans(phoneNumber: string, limit?: number, offset?: number): Promise<{
        scans: Scan[];
        total: number;
        limit: number;
        offset: number;
    }>;
    static getScanById(id: number, userPhone: string): Promise<Scan>;
    static getScansWithFilters(filters: ScanFilters): Promise<Scan[]>;
    static getUserStats(phoneNumber: string): Promise<any>;
    static deleteScan(id: number, userPhone: string): Promise<void>;
}
//# sourceMappingURL=scan.service.d.ts.map