
export interface ILoadTarget {
    id: string;
    factory?:string;
    production: string;
    line: string;
    spi_target: number;
    aoi_pre_target: number;
    aoi_post_target: number;
    mount_drop_target: number;
    mount_pickup_target: number;
    mount_balance_target: number;
    mount_effic_target: number;
    mount_yield_target: number;
    emp?: string;
}

