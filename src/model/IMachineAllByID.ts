export interface IMachineAllByID {
    id?: string;
    factory: string;
    production: string;
    line: string;
    lane: string;
    program: string;
    emp?: string;
    data: { mc: string; ct: number }[];
}