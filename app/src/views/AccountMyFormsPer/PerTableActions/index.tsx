import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { TableActions } from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import MenuItem from '#components/next/MenuItem';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useAlert from '#hooks/useAlert';
import { downloadFile } from '#utils/common';
import {
    PER_PHASE_ACTION,
    PER_PHASE_ASSESSMENT,
    PER_PHASE_OVERVIEW,
    PER_PHASE_PRIORITIZATION,
    PER_PHASE_WORKPLAN,
} from '#utils/domain/per';
import {
    type GoApiResponse,
    useLazyRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type AggregatedPerProcessStatusResponse = GoApiResponse<'/api/v2/aggregated-per-process-status/'>;
type PerPhase = NonNullable<AggregatedPerProcessStatusResponse['results']>[number]['phase'];

const perPhaseFormRoutes = {
    [PER_PHASE_OVERVIEW]: 'perOverviewForm',
    [PER_PHASE_ASSESSMENT]: 'perAssessmentForm',
    [PER_PHASE_PRIORITIZATION]: 'perPrioritizationForm',
    [PER_PHASE_WORKPLAN]: 'perWorkPlanForm',
} as const;

function getPhaseFormRoute(phase: number) {
    if (
        phase === PER_PHASE_OVERVIEW
        || phase === PER_PHASE_ASSESSMENT
        || phase === PER_PHASE_PRIORITIZATION
        || phase === PER_PHASE_WORKPLAN
    ) {
        return perPhaseFormRoutes[phase];
    }

    return undefined;
}

export interface Props {
    phase: PerPhase;
    phaseDisplay: string | undefined;
    perId: number;
    country: string;
}

function PerTableActions(props: Props) {
    const {
        perId,
        phase,
        phaseDisplay,
        country,
    } = props;

    const alert = useAlert();
    const strings = useTranslation(i18n);
    const { per_perphases } = useGlobalEnums();
    const phaseMap = listToMap(
        per_perphases,
        ({ key }) => key,
        ({ value }) => value,
    );

    const {
        pending: exportPending,
        trigger: triggerPerExcelExport,
    } = useLazyRequest({
        url: '/api/v2/export-per/{id}/',
        isExcelRequest: true,
        pathVariables: isDefined(perId) ? {
            id: String(perId),
        } : undefined,
        onSuccess: (response) => {
            try {
                downloadFile(response as Blob, `${country}-per-${phaseDisplay}`, 'xlsx');
            } catch {
                alert.show(
                    strings.failureToDownloadMessage,
                    { variant: 'danger' },
                );
            }
        },
        onFailure: () => {
            alert.show(
                strings.failureToExportMessage,
                { variant: 'danger' },
            );
        },
    });

    const handleExportClick = useCallback(
        () => {
            triggerPerExcelExport(null);
        },
        [triggerPerExcelExport],
    );

    if (isNotDefined(phase)) {
        return null;
    }

    return (
        <TableActions
            actions={(
                <>
                    {phase <= PER_PHASE_WORKPLAN && (
                        <Link
                            to={getPhaseFormRoute(phase)}
                            urlParams={{ perId }}
                            variant="secondary"
                        >
                            {resolveToString(
                                strings.tableActionEditLabel,
                                { phaseDisplay },
                            )}
                        </Link>
                    )}
                    {phase === PER_PHASE_ACTION && (
                        <Link
                            to="perWorkPlanForm"
                            urlParams={{ perId }}
                            variant="secondary"
                        >
                            {resolveToString(
                                strings.tableActionEditLabel,
                                { phaseDisplay: phaseMap?.[PER_PHASE_WORKPLAN] ?? '--' },
                            )}
                        </Link>
                    )}
                </>
            )}
        >
            <MenuItem
                to="perOverviewForm"
                urlParams={{ perId }}
            >
                {resolveToString(
                    phase === PER_PHASE_OVERVIEW
                        ? strings.tableActionEditLabel
                        : strings.tableActionViewLabel,
                    { phaseDisplay: phaseMap?.[PER_PHASE_OVERVIEW] ?? '--' },
                )}
            </MenuItem>
            {phase > PER_PHASE_ASSESSMENT && (
                <MenuItem
                    to="perAssessmentForm"
                    urlParams={{ perId }}
                >
                    {resolveToString(
                        strings.tableActionViewLabel,
                        { phaseDisplay: phaseMap?.[PER_PHASE_ASSESSMENT] ?? '--' },
                    )}
                </MenuItem>
            )}
            {phase > PER_PHASE_PRIORITIZATION && (
                <MenuItem
                    to="perPrioritizationForm"
                    urlParams={{ perId }}
                >
                    {resolveToString(
                        strings.tableActionEditLabel,
                        { phaseDisplay: phaseMap?.[PER_PHASE_PRIORITIZATION] ?? '--' },
                    )}
                </MenuItem>
            )}
            <MenuItem
                name={undefined}
                disabled={exportPending}
                onClick={handleExportClick}
            >
                {strings.dropdownPerActionExportLabel}
            </MenuItem>
        </TableActions>
    );
}

export default PerTableActions;
