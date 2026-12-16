import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { type DocumentType } from '#generated/gql';

import {
    type AdminArea,
    parseNumber,
} from '../utils';
import { type ARC_OBSERVATIONS_QUERY } from './queries';

type ObservationsResult = DocumentType<typeof ARC_OBSERVATIONS_QUERY>;
type ObservationRow = ObservationsResult['arcRainfallObservations']['results'][number];

export interface ArcObservation {
    id: string;
    observationDate: string;
    pcode: string;
    // Backend id, the key the trigger event's affected areas use
    adminAreaId: number;
    name: string;
    impact: number | undefined;
    eventRp: number | undefined;
    cellTrigger: boolean;
    ingestedAt: string;
}

export interface ArcDistrictEvent {
    // The pcode is the only key shared with GO admin areas and HDX data
    id: string;
    name: string;
    adminArea: AdminArea | undefined;
    observation: ArcObservation;
    // Status of the national trigger event, only when it covers this district
    triggerEventStatus: string | undefined;
}

interface ArcTriggerEvent {
    status: string;
    affectedAdminAreas: number[] | null | undefined;
}

export function toObservations(rows: ObservationRow[] | undefined): ArcObservation[] {
    return rows?.map((row) => ({
        id: row.id,
        observationDate: row.observationDate,
        pcode: row.adminArea.pcode,
        adminAreaId: Number(row.adminArea.id),
        name: row.adminArea.name,
        impact: parseNumber(row.impact),
        eventRp: row.eventRp ?? undefined,
        cellTrigger: row.cellTrigger,
        ingestedAt: row.ingestedAt,
    })) ?? [];
}

export function getObservationDates(observations: ArcObservation[]) {
    return [...new Set(observations.map((observation) => observation.observationDate))]
        .sort((a, b) => b.localeCompare(a));
}

// Triggered districts stay listed even when the modelled impact is zero
export function getDistrictEvents(
    observations: ArcObservation[],
    date: string | undefined,
    adminAreaByCode: Record<string, AdminArea | undefined>,
    triggerEvent: ArcTriggerEvent | undefined,
): ArcDistrictEvent[] {
    return observations
        .filter((observation) => (
            observation.observationDate === date
            && (observation.cellTrigger || (observation.impact ?? 0) > 0)
        ))
        .sort((a, b) => (b.impact ?? 0) - (a.impact ?? 0))
        .map((observation) => ({
            id: observation.pcode,
            name: observation.name,
            adminArea: adminAreaByCode[observation.pcode],
            observation,
            triggerEventStatus: triggerEvent?.affectedAdminAreas?.includes(observation.adminAreaId)
                ? triggerEvent.status
                : undefined,
        }));
}

export function getTriggeredDistrictCount(
    observations: ArcObservation[],
    date: string | undefined,
) {
    return observations
        .filter((observation) => observation.observationDate === date && observation.cellTrigger)
        .length;
}

// The national return period is the highest district return period on the date
export function getNationalReturnPeriod(observations: ArcObservation[], date: string | undefined) {
    const returnPeriods = observations
        .filter((observation) => observation.observationDate === date)
        .map((observation) => observation.eventRp)
        .filter(isDefined);
    if (returnPeriods.length === 0) {
        return undefined;
    }
    return Math.max(...returnPeriods);
}

export function getLatestIngestedAt(observations: ArcObservation[], date: string | undefined) {
    const times = observations
        .filter((observation) => observation.observationDate === date)
        .map((observation) => observation.ingestedAt);
    if (times.length === 0) {
        return undefined;
    }
    return times.reduce((latest, time) => (
        new Date(time).getTime() > new Date(latest).getTime() ? time : latest
    ));
}

// The active date per district, plus every date so map classes stay stable
export function getImpactValues(observations: ArcObservation[], date: string | undefined) {
    const valueByPcode: Record<string, number> = {};
    const allValues: number[] = [];

    observations.forEach((observation) => {
        if (isNotDefined(observation.impact)) {
            return;
        }
        allValues.push(observation.impact);
        if (observation.observationDate === date) {
            valueByPcode[observation.pcode] = observation.impact;
        }
    });

    return { valueByPcode, allValues };
}
