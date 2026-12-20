// NOTE: A PER rating goes from 1 ("Does not exist") to 5 ("High performance").
// 0 means "Not reviewed", it is never averaged in so it has no level.
export type PERRatingLevel = 1 | 2 | 3 | 4 | 5;

export const MAX_PER_RATING = 5;

export function getPERRatingLevel(rating: number): PERRatingLevel {
    if (rating >= 5) return 5;
    if (rating >= 4) return 4;
    if (rating >= 3) return 3;
    if (rating >= 2) return 2;
    return 1;
}
