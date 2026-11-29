// NOTE: Omit flattens a union into one object type, losing which props go together;
// this applies it to each member, so discriminated prop unions survive
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
