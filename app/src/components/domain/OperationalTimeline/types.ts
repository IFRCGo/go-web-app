// NOTE: the timeframes are indicative phases of a response, not calendar dates
export const PHASES = [
    'pre_disaster',
    'w1',
    'w2',
    'w3',
    'w4',
    'month_2',
    'month_3',
    'month_4',
    'month_5_12',
    'closure',
] as const;

export type PhaseKey = typeof PHASES[number];

export interface TimelineDocument {
    label: string;
    url: string;
}

export interface TimelineBar {
    id: string;
    label: string;
    startPhase: PhaseKey;
    endPhase: PhaseKey;
    description?: string;
    documents?: TimelineDocument[];
    /** The linked folder exists but has no resources yet */
    isEmpty?: boolean;
}

export interface TimelineSector {
    id: string;
    label: string;
    description: string;
    /** Root folder of the sector */
    url?: string;
    bars: TimelineBar[];
}
