import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    LegendItem,
    ListView,
    ProgressBar,
    RadioInput,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import {
    PER_PHASE_ACTION,
    PER_PHASE_ASSESSMENT,
    PER_PHASE_OVERVIEW,
} from '#utils/domain/per';

import { type SummaryKpiKey } from '../PERSummaryDashboard/dataHandler';

import i18n from './i18n.json';

interface KPI {
    key: SummaryKpiKey;
    value: number;
    /** The colour of the phase the figure counts */
    color?: string;
}

interface Props {
    kpis: KPI[];
    activeKey: SummaryKpiKey;
    /** Called with the chosen KPI, and with the active KPI when it is chosen again */
    onKpiClick: (key: SummaryKpiKey) => void;
    /** What the overall figure covers, such as the chosen region; all regions by default */
    scopeLabel?: string;
}

interface KpiCard {
    key: SummaryKpiKey;
    value: number;
    content: React.ReactNode;
    footer: React.ReactNode;
}

const kpiPhase: Partial<Record<SummaryKpiKey, number>> = {
    orientation: PER_PHASE_OVERVIEW,
    assessment: PER_PHASE_ASSESSMENT,
    action: PER_PHASE_ACTION,
};

function kpiKeySelector(kpi: KpiCard) {
    return kpi.key;
}
function kpiContentSelector(kpi: KpiCard) {
    return kpi.content;
}
function kpiFooterSelector(kpi: KpiCard) {
    return kpi.footer;
}
// NOTE: a phase with no National Society in it filters to nothing
function kpiDisabledSelector(kpi: KpiCard) {
    return kpi.key !== 'total-engaged' && kpi.value === 0;
}

function PERKPITabs(props: Props) {
    const {
        kpis,
        activeKey,
        onKpiClick,
        scopeLabel,
    } = props;

    const strings = useTranslation(i18n);

    const kpiLabels = useMemo<Record<SummaryKpiKey, string>>(
        () => ({
            'total-engaged': strings.kpiTotalEngagedLabel,
            orientation: strings.kpiOrientationLabel,
            assessment: strings.kpiAssessmentLabel,
            action: strings.kpiActionLabel,
            completed: strings.kpiCompletedLabel,
        }),
        [strings],
    );

    const total = kpis.find((kpi) => kpi.key === 'total-engaged')?.value ?? 0;

    const cards = useMemo(
        () => kpis.map((kpi): KpiCard => {
            const phase = kpiPhase[kpi.key];
            let title: React.ReactNode;
            if (isDefined(phase)) {
                title = (
                    <LegendItem
                        color={kpi.color ?? ''}
                        label={resolveToString(strings.kpiPhaseTitle, { number: phase })}
                    />
                );
            } else {
                title = (
                    <Text textSize="sm">
                        {kpi.key === 'total-engaged'
                            ? strings.kpiOverallTitle
                            : strings.kpiRepeatCyclesTitle}
                    </Text>
                );
            }

            let footer: React.ReactNode;
            if (kpi.key === 'total-engaged') {
                footer = (
                    <Text
                        variant="light"
                        textSize="sm"
                    >
                        {scopeLabel ?? strings.kpiAcrossRegions}
                    </Text>
                );
            } else if (kpi.value === 0) {
                footer = (
                    <Text
                        variant="light"
                        textSize="sm"
                    >
                        {strings.kpiNoneInPhase}
                    </Text>
                );
            } else {
                footer = (
                    <ProgressBar
                        heading={<Text textSize="sm">{strings.kpiShareOfEngaged}</Text>}
                        value={kpi.value}
                        totalValue={total}
                        color={kpi.color}
                        withPercentage
                    />
                );
            }

            return {
                key: kpi.key,
                value: kpi.value,
                content: (
                    <ListView
                        layout="block"
                        spacing="2xs"
                    >
                        {title}
                        <Text
                            variant="strong"
                            textSize="2xl"
                        >
                            {kpi.value}
                        </Text>
                        <Text
                            variant="light"
                            textSize="sm"
                        >
                            {kpiLabels[kpi.key]}
                        </Text>
                    </ListView>
                ),
                footer,
            };
        }),
        [kpis, strings, scopeLabel, total, kpiLabels],
    );

    const handleKpiChange = useCallback(
        (key: SummaryKpiKey | undefined) => onKpiClick(key ?? activeKey),
        [onKpiClick, activeKey],
    );

    return (
        <RadioInput
            name={undefined}
            ariaLabel={strings.kpiTabsContainerLabel}
            options={cards}
            keySelector={kpiKeySelector}
            labelSelector={kpiContentSelector}
            descriptionSelector={kpiFooterSelector}
            disabledSelector={kpiDisabledSelector}
            value={activeKey}
            onChange={handleKpiChange}
            withDeselect
            variant="card"
            layout="grid"
            layoutOptions={{ numPreferredColumns: 5 }}
        />
    );
}

export default PERKPITabs;
