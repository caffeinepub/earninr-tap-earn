import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    lastClaimed: Time;
    balance: bigint;
    autoMinerLevel: bigint;
    tapMultiplierLevel: bigint;
    collectorLevel: bigint;
}
export type Time = bigint;
export interface backendInterface {
    claimAutoEarned(): Promise<bigint>;
    getLeaderboard(): Promise<Array<UserProfile>>;
    getProfile(): Promise<UserProfile>;
    tap(): Promise<bigint>;
}
