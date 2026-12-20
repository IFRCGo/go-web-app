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
                onChange={(phaseCohort) => onFiltersChange((prev) => ({
                    ...prev,
                    phaseCohort: phaseCohort ?? null,
                    minimumCycles: null,
                }))}
            />
            <SelectInput
                name={undefined}
                ariaLabel={strings.filterAssessmentTypeLabel}
                placeholder={strings.filterAssessmentTypePlaceholder}
                options={assessmentTypeOptions}
                keySelector={assessmentTypeKeySelector}
                labelSelector={stringLabelSelector}
                value={filters.assessmentType}
                onChange={(assessmentType) => onFiltersChange((prev) => ({
                    ...prev,
                    assessmentType: assessmentType ?? null,
                }))}
            />
            <SelectInput
                name={undefined}
                ariaLabel={strings.filterYearLabel}
                placeholder={strings.filterYearPlaceholder}
                options={yearOptions}
                keySelector={numericKeySelector}
                labelSelector={stringLabelSelector}
                value={filters.year}
                onChange={(year) => onFiltersChange((prev) => ({
                    ...prev,
                    year: year ?? null,
                }))}
            />
            <Switch
                name={undefined}
                label={strings.filterTwoCyclesOnly}
                value={filters.minimumCycles === 2}
                onChange={(twoCyclesOnly) => onFiltersChange((prev) => ({
                    ...prev,
                    phaseCohort: null,
                    minimumCycles: twoCyclesOnly ? 2 : null,
                }))}
                withLabelFirst
            />
        </>
    );
}

export default PERSummaryFilters;
