export declare const connectDatabase: () => Promise<void>;
export declare const query: (sql: string, params?: any[]) => any[];
export declare const execute: (sql: string, params?: any[]) => {
    lastInsertRowid: number;
    changes: number;
};
export declare const get: (sql: string, params?: any[]) => any;
export declare const closeDatabase: () => void;
//# sourceMappingURL=database.d.ts.map