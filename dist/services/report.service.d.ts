import { ScanFilters } from '../models/Scan.model';
export interface ReportStats {
    totalScans: number;
    totalUsers: number;
    uniquePhonesScanned: number;
    scansToday: number;
    scansThisWeek: number;
    scansThisMonth: number;
    topScannedPhones: Array<{
        phone: string;
        count: number;
    }>;
    topScanners: Array<{
        phone: string;
        count: number;
    }>;
}
export interface DateRangeReport {
    startDate: Date;
    endDate: Date;
    totalScans: number;
    scans: any[];
    dailyBreakdown: Array<{
        date: string;
        count: number;
    }>;
}
export declare class ReportService {
    /**
     * Get overall statistics for the system
     */
    static getSystemStats(): Promise<ReportStats>;
    /**
     * Get report for a specific date range
     */
    static getDateRangeReport(startDate: Date, endDate: Date, userPhone?: string): Promise<DateRangeReport>;
    /**
     * Get user-specific report
     */
    static getUserReport(userPhone: string): Promise<any>;
    /**
     * Export scans to CSV format (returns as string)
     */
    static exportScansToCsv(filters: ScanFilters): Promise<string>;
}
//# sourceMappingURL=report.service.d.ts.map