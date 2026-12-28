import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    SelectInput,
    Switch,
} from '@ifrc-go/ui/next';
import {
    numericKeySelector,
    stringLabelSelector,
} from '@ifrc-go/ui/utils';

import {
    type AssessmentTypeKey,
    type DashboardFilterState,
    type PhaseCohort,
} from '../data';

import i18n from './i18n.json';

interface Props {
    filters: DashboardFilterState;
    onFiltersChange: React.Dispatch<React.SetStateAction<DashboardFilterState>>;
    phaseOptions: Array<{ key: PhaseCohort; label: string }>;
    assessmentTypeOptions: Array<{ key: AssessmentTypeKey; label: string }>;
    yearOptions: Array<{ key: number; label: string }>;
}

function phaseKeySelector(option: { key: PhaseCohort }) {
    return option.key;
}
function assessmentTypeKeySelector(option: { key: AssessmentTypeKey }) {
    return option.key;
}

/**
 * The inputs for the PER summary's filters besides the region: the same
 * filters the figures, map and charts set when clicked
 */
function PERSummaryFilters(props: Props) {
    const {
        filters,
        onFiltersChange,
        phaseOptions,
        assessmentTypeOptions,
        yearOptions,
    } = props;

    const strings = useTranslation(i18n);

    const handlePhaseCohortChange = useCallback(
        (phaseCohort: PhaseCohort | undefined) => onFiltersChange((prev) => ({
            ...prev,
            phaseCohort: phaseCohort ?? null,
            minimumCycles: null,
        })),
        [onFiltersChange],
    );

    const handleAssessmentTypeChange = useCallback(
        (assessmentType: AssessmentTypeKey | undefined) => onFiltersChange((prev) => ({
            ...prev,
            assessmentType: assessmentType ?? null,
        })),
        [onFiltersChange],
    );

    const handleYearChange = useCallback(
        (year: number | undefined) => onFiltersChange((prev) => ({
            ...prev,
            year: year ?? null,
        })),
        [onFiltersChange],
    );

    const handleTwoCyclesOnlyChange = useCallback(
        (twoCyclesOnly: boolean) => onFiltersChange((prev) => ({
            ...prev,
            phaseCohort: null,
            minimumCycles: twoCyclesOnly ? 2 : null,
        })),
        [onFiltersChange],
    );

    return (
        <>
            <SelectInput
                name={undefined}
                ariaLabel={strings.filterPhaseLabel}
                placeholder={strings.filterPhasePlaceholder}
                options={phaseOptions}
                keySelector={phaseKeySelector}
                labelSelector={stringLabelSelector}
                value={filters.phaseCohort}
                onChange={handlePhaseCohortChange}
            />
            <SelectInput
                name={undefined}
                ariaLabel={strings.filterAssessmentTypeLabel}
                placeholder={strings.filterAssessmentTypePlaceholder}
                options={assessmentTypeOptions}
                keySelector={assessmentTypeKeySelector}
                labelSelector={stringLabelSelector}
                value={filters.assessmentType}
                onChange={handleAssessmentTypeChange}
            />
            <SelectInput
                name={undefined}
                ariaLabel={strings.filterYearLabel}
                placeholder={strings.filterYearPlaceholder}
                options={yearOptions}
                keySelector={numericKeySelector}
                labelSelector={stringLabelSelector}
                value={filters.year}
                onChange={handleYearChange}
            />
            <Switch
                name={undefined}
                label={strings.filterTwoCyclesOnly}
                value={filters.minimumCycles === 2}
                onChange={handleTwoCyclesOnlyChange}
                withLabelFirst
            />
        </>
    );
}

export default PERSummaryFilters;
