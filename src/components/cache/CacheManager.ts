export class CacheManager {
    private static cacheEnable: boolean = false; // from reference
    private static cachePermission: boolean = false; // from permission

    private constructor() {}
    
    static setCacheState(state: boolean): void {
        this.cacheEnable = state;
    };

    static isCachingEnabled(): boolean {
        return this.cacheEnable && this.cachePermission;
    };

    static setCachePermission(state: boolean): void {
        this.cachePermission = state;
    };
}