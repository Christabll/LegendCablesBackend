export declare const config: {
    server: {
        port: number;
        nodeEnv: string;
        apiPrefix: string;
        baseUrl: string;
    };
    database: {
        path: string;
    };
    jwt: {
        secret: string;
        refreshSecret: string;
        expiresIn: string;
        refreshExpiresIn: string;
    };
    cors: {
        origin: string;
        credentials: boolean;
    };
    rateLimit: {
        apiWindowMs: number;
        apiMax: number;
        authWindowMs: number;
        authMax: number;
    };
    pagination: {
        defaultLimit: number;
        maxLimit: number;
        defaultOffset: number;
    };
    reports: {
        topItemsLimit: number;
        defaultRecentScansLimit: number;
        defaultUserScansLimit: number;
    };
    logger: {
        level: string;
        serviceName: string;
    };
};
//# sourceMappingURL=env.d.ts.map