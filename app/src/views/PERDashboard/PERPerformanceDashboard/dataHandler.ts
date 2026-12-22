import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { getPerAreaColor } from '#utils/domain/per';

import {
    assessmentTypeKey,
    type ComponentAssessment,
    type DashboardFilterState,
    dateTimestamp,
    hasReachedAssessment,
    type PerformanceComponent,
    type PerformanceCountryAssessment,
    type PerformanceData,
} from '../data';
import type { Props as PERRatingAnalysisProps } from '../PERRatingAnalysis';

export type PerformanceFilterState = DashboardFilterState & {
    cycle: number | null;
};

type RatingCycle = PERRatingAnalysisProps['overallRating']['cycleRatings'][number];

interface FlattenedComponentAssessment extends ComponentAssessment {
    componentId: number;
    componentNum: number;
    componentLetter: string | null;
    componentName: string | null;
    areaNum: number | null;
    areaName: string | null;
}

interface ComponentRatingSummary {
    componentId: number;
    componentNum: number;
    componentLetter: string | null;
    componentName: string;
    areaName: string;
    areaNum: number | null;
    rating: number;
    cycleRatings: RatingCycle[];
}

function compareAssessmentRecency(
    left: ComponentAssessment,
    right: ComponentAssessment,
): number {
    return left.assessmentNumber - right.assessmentNumber
        || dateTimestamp(left.dateOfAssessment) - dateTimestamp(right.dateOfAssessment)
        || (left.assessmentId ?? -1) - (right.assessmentId ?? -1);
}

// NOTE: Sub-components share their component number (14 A to 14 N are all 14), so they
// are ordered by their letter
function compareComponentNumbers(
    left: Pick<ComponentRatingSummary, 'componentNum' | 'componentLetter'>,
    right: Pick<ComponentRatingSummary, 'componentNum' | 'componentLetter'>,
): number {
    return left.componentNum - right.componentNum
        || (left.componentLetter ?? '').localeCompare(right.componentLetter ?? '');
}

// NOTE: A rating of 0 means "Not reviewed". Like a missing rating it is not a score,
// so it is left out of every average.
function isRated(rating: number | null): rating is number {
    return isDefined(rating) && rating > 0;
}

function getRatedValues(assessments: Pick<ComponentAssessment, 'ratingValue'>[]): number[] {
    return assessments
        .map((assessment) => assessment.ratingValue)
        .filter(isRated);
}

// NOTE: The parent of component 14 is only rated through its sub-components (14 A to
// 14 N). Each sub-component is a component of its own and counts equally in the averages.
function flattenComponentAssessments(data: PerformanceData): FlattenedComponentAssessment[] {
    return data.assessments
        .filter((component) => !component.isParent)
        .flatMap((component: PerformanceComponent) => (
            component.assessments.map((assessment) => ({
                ...assessment,
                componentId: component.componentId,
                componentNum: component.componentNum,
                componentLetter: component.componentLetter,
                componentName: component.componentName,
                areaNum: component.areaNum,
                areaName: component.areaName,
            }))
        ));
}

function deduplicateComponentAssessments(
    assessments: FlattenedComponentAssessment[],
): FlattenedComponentAssessment[] {
    const deduplicated = new Map<string, FlattenedComponentAssessment>();
    assessments.forEach((assessment) => {
        const assessmentKey = assessment.assessmentId === null
            ? [
                assessment.countryId,
                assessment.assessmentNumber,
                assessment.dateOfAssessment,
            ].join(':')
            : String(assessment.assessmentId);
        const key = `${assessment.componentId}:${assessmentKey}`;
        const current = deduplicated.get(key);
        if (
            !current
            || (current.ratingValue === null && assessment.ratingValue !== null)
            || (
                current.ratingValue !== null
                && assessment.ratingValue !== null
                && assessment.ratingValue > current.ratingValue
            )
        ) {
            deduplicated.set(key, assessment);
        }
    });
    return Array.from(deduplicated.values());
}

function getYear(value: string): number | null {
    const timestamp = Date.parse(value);
    return Number.isNaN(timestamp) ? null : new Date(timestamp).getUTCFullYear();
}

function matchesFilter(
    item: ComponentAssessment | PerformanceCountryAssessment,
    filters: PerformanceFilterState,
    includeCycle: boolean,
): boolean {
    if (filters.countryId !== null && item.countryId !== filters.countryId) {
        return false;
    }
    if (filters.region !== null && item.regionName !== filters.region) {
        return false;
    }
    if (
        filters.year !== null
        && (
            item.dateOfAssessment === null
            || getYear(item.dateOfAssessment) !== filters.year
        )
    ) {
        return false;
    }
    if (
        filters.assessmentType !== null
        && assessmentTypeKey(item.typeOfAssessment) !== filters.assessmentType
    ) {
        return false;
    }
    if (includeCycle && filters.cycle !== null && item.assessmentNumber !== filters.cycle) {
        return false;
    }
    return true;
}

function allCountryAssessments(data: PerformanceData): PerformanceCountryAssessment[] {
    return Object.values(data.countryAssessments).flat();
}

// NOTE: Without values there is no rating, which is not the same as a rating of 0
function average(values: number[]): number | undefined {
    if (values.length === 0) {
        return undefined;
    }
    return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2));
}

function latestByCountry(
    assessments: FlattenedComponentAssessment[],
): Map<number, FlattenedComponentAssessment> {
    const latest = new Map<number, FlattenedComponentAssessment>();
    assessments.forEach((assessment) => {
        if (assessment.countryId === null) {
            return;
        }
        const current = latest.get(assessment.countryId);
        if (!current || compareAssessmentRecency(assessment, current) > 0) {
            latest.set(assessment.countryId, assessment);
        }
    });
    return latest;
}

// NOTE: An NS is represented by its latest assessment. When that assessment did not
// rate the component, the NS is left out instead of falling back to an older rating.
function getComponentRating(assessments: FlattenedComponentAssessment[]): number | undefined {
    return average(getRatedValues(Array.from(latestByCountry(assessments).values())));
}

function groupByComponent(
    assessments: FlattenedComponentAssessment[],
): FlattenedComponentAssessment[][] {
    const byComponent = new Map<number, FlattenedComponentAssessment[]>();
    assessments.forEach((assessment) => {
        const values = byComponent.get(assessment.componentId) ?? [];
        values.push(assessment);
        byComponent.set(assessment.componentId, values);
    });
    return Array.from(byComponent.values());
}

// NOTE: Every component counts equally, as in the "Average PER rating" of the header, so a
// cycle card and the header show the same rating when that cycle is selected
function getOverallRating(assessments: FlattenedComponentAssessment[]): number | undefined {
    return average(groupByComponent(assessments).map(getComponentRating).filter(isDefined));
}

function averageCycleRatings(cycleRatings: RatingCycle[]): RatingCycle[] {
    const cycles = Array.from(new Set(cycleRatings.map((item) => item.cycle)))
        .sort((left, right) => Number(left) - Number(right));
    return cycles.flatMap((cycle) => {
        const rating = average(
            cycleRatings
                .filter((item) => item.cycle === cycle)
                .map((item) => item.rating),
        );
        return isDefined(rating) ? [{ cycle, rating }] : [];
    });
}

function buildComponentRating(
    assessments: FlattenedComponentAssessment[],
): ComponentRatingSummary | undefined {
    const sample = assessments.find(
        (assessment) => assessment.componentName !== null && assessment.areaName !== null,
    );
    if (!sample || sample.componentName === null || sample.areaName === null) {
        return undefined;
    }

    const rating = getComponentRating(assessments);
    if (isNotDefined(rating)) {
        return undefined;
    }

    return {
        componentId: sample.componentId,
        componentNum: sample.componentNum,
        componentLetter: sample.componentLetter,
        componentName: sample.componentName,
        areaName: sample.areaName,
        areaNum: sample.areaNum,
        rating,
        cycleRatings: averageCycleRatings(
            assessments.flatMap(({ assessmentNumber, ratingValue }) => (
                isRated(ratingValue)
                    ? [{ cycle: String(assessmentNumber), rating: ratingValue }]
                    : []
            )),
        ),
    };
}

function changeFor(cycles: RatingCycle[]): number {
    if (cycles.length < 2) {
        return 0;
    }
    const previous = cycles[cycles.length - 2]?.rating ?? 0;
    const current = cycles[cycles.length - 1]?.rating ?? 0;
    return Number((current - previous).toFixed(2));
}

function withChange<T extends { cycleRatings: RatingCycle[] }>(value: T) {
    const change = changeFor(value.cycleRatings);
    return {
        ...value,
        change,
        changeDirection: change >= 0 ? 'up' as const : 'down' as const,
    };
}

export function getPerformanceRatings(
    data: PerformanceData,
    filters: PerformanceFilterState,
): PERRatingAnalysisProps {
    const filtered = deduplicateComponentAssessments(flattenComponentAssessments(data))
        .filter((assessment) => matchesFilter(assessment, filters, true));
    const components = groupByComponent(filtered)
        .map(buildComponentRating)
        .filter((component): component is ComponentRatingSummary => component !== undefined)
        .sort(compareComponentNumbers);

    const byArea = new Map<string, ComponentRatingSummary[]>();
    components.forEach((component) => {
        const values = byArea.get(component.areaName) ?? [];
        values.push(component);
        byArea.set(component.areaName, values);
    });
    const areas = Array.from(byArea.entries()).flatMap(([name, areaComponents]) => {
        const rating = average(areaComponents.map((component) => component.rating));
        if (isNotDefined(rating)) {
            return [];
        }
        return [withChange({
            type: 'area' as const,
            name,
            rating,
            cycleRatings: averageCycleRatings(
                areaComponents.flatMap((component) => component.cycleRatings),
            ),
            areaColor: getPerAreaColor(areaComponents[0]?.areaNum ?? undefined),
        })];
    });

    const overall = withChange({
        // NOTE: 0 when no component is rated, which PERRatingAnalysis shows as "-"
        rating: average(components.map((component) => component.rating)) ?? 0,
        cycleRatings: averageCycleRatings(
            components.flatMap((component) => component.cycleRatings),
        ),
    });

    return {
        overallRating: overall,
        areaData: areas,
        componentData: components.map((component) => withChange({
            type: 'component' as const,
            key: String(component.componentId),
            id: component.componentNum,
            letter: component.componentLetter,
            name: component.componentName,
            rating: component.rating,
            cycleRatings: component.cycleRatings,
            areaColor: getPerAreaColor(component.areaNum ?? undefined),
        })),
    };
}

export function getTotalAssessments(
    data: PerformanceData,
    filters: PerformanceFilterState,
): number {
    return new Set(
        flattenComponentAssessments(data)
            .filter((assessment) => matchesFilter(assessment, filters, true))
            .map((assessment) => (
                assessment.assessmentId === null
                    ? [
                        assessment.countryId,
                        assessment.assessmentNumber,
                        assessment.dateOfAssessment,
                    ].join(':')
                    : String(assessment.assessmentId)
            )),
    ).size;
}

export function getPerformanceCycles(
    data: PerformanceData,
    filters: PerformanceFilterState,
): {
    total_cycles: number;
    cycles: Array<{
        cycleNumber: number;
        completed: number;
        inProgress: number;
        rating: number | null;
        totalNS: number;
        ratingChange: number;
    }>;
} {
    const entries = allCountryAssessments(data)
        .filter((entry) => hasReachedAssessment(entry) && matchesFilter(entry, filters, false));
    const countriesByCycle = new Map<number, Set<number>>();
    entries.forEach((entry) => {
        if (entry.countryId === null) {
            return;
        }
        const countries = countriesByCycle.get(entry.assessmentNumber) ?? new Set<number>();
        countries.add(entry.countryId);
        countriesByCycle.set(entry.assessmentNumber, countries);
    });
    const componentAssessmentsByCycle = new Map<number, FlattenedComponentAssessment[]>();
    deduplicateComponentAssessments(flattenComponentAssessments(data))
        .filter((assessment) => matchesFilter(assessment, filters, false))
        .forEach((assessment) => {
            const values = componentAssessmentsByCycle.get(assessment.assessmentNumber) ?? [];
            values.push(assessment);
            componentAssessmentsByCycle.set(assessment.assessmentNumber, values);
        });
    const cycles = Array.from(new Set([
        ...countriesByCycle.keys(),
        ...componentAssessmentsByCycle.keys(),
    ])).sort((left, right) => left - right);
    const allCycleData = cycles.map((cycle, index) => {
        const countries = countriesByCycle.get(cycle) ?? new Set<number>();
        const laterCountries = new Set<number>();
        cycles.slice(index + 1).forEach((laterCycle) => {
            countriesByCycle.get(laterCycle)?.forEach((countryId) => laterCountries.add(countryId));
        });
        const completed = Array.from(countries)
            .filter((countryId) => laterCountries.has(countryId))
            .length;
        return {
            cycleNumber: cycle,
            completed,
            inProgress: countries.size - completed,
            // NOTE: null when no assessment of the cycle is rated, so it is not drawn as 0
            rating: getOverallRating(componentAssessmentsByCycle.get(cycle) ?? []) ?? null,
            totalNS: countries.size,
        };
    });
    const allCycleDataWithChanges = allCycleData.map((cycle, index) => {
        const previousRating = allCycleData[index - 1]?.rating;
        return {
            ...cycle,
            ratingChange: isDefined(previousRating) && isDefined(cycle.rating)
                ? Number((cycle.rating - previousRating).toFixed(2))
                : 0,
        };
    });
    const chosenCycles = filters.cycle === null
        ? allCycleDataWithChanges
        : allCycleDataWithChanges.filter((cycle) => cycle.cycleNumber === filters.cycle);
    // NOTE: every cycle stays listed, so another one can be chosen; the total follows the choice
    return {
        total_cycles: chosenCycles.reduce((sum, cycle) => sum + cycle.totalNS, 0),
        cycles: allCycleDataWithChanges,
    };
}
