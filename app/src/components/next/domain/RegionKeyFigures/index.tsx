import {
    AppealsIcon,
    AppealsTwoIcon,
    DrefIcon,
    FundingCoverageIcon,
    FundingIcon,
    TargetedPopulationIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    KeyFigureCard,
    ListView,
} from '@ifrc-go/ui/next';
import { getPercentage } from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type RegionResponse = GoApiResponse<'/api/v2/region/{id}/'>;

interface Props {
    regionId: number;
    regionResponse: RegionResponse | undefined;
}

/** The appeal and country plan figures of a region, as cards in a row */
function RegionKeyFigures(props: Props) {
    const {
        regionId,
        regionResponse,
    } = props;

    const strings = useTranslation(i18n);

    const {
        pending: aggregatedAppealPending,
        response: aggregatedAppealResponse,
    } = useRequest({
        url: '/api/v2/appeal/aggregated',
        query: { region: regionId },
    });

    if (!aggregatedAppealPending && isNotDefined(aggregatedAppealResponse)) {
        return null;
    }

    return (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 6 }}
        >
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<DrefIcon />}
                value={aggregatedAppealResponse?.active_drefs}
                info={strings.regionKeyFiguresActiveDrefsDescription}
                label={strings.regionKeyFiguresActiveDrefsLabel}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<AppealsIcon />}
                value={aggregatedAppealResponse?.active_appeals}
                info={strings.regionKeyFiguresActiveAppealsDescription}
                label={strings.regionKeyFiguresActiveAppealsLabel}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<FundingIcon />}
                value={aggregatedAppealResponse?.amount_requested_dref_included}
                format="compact"
                label={strings.regionKeyFiguresBudgetLabel}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<FundingCoverageIcon />}
                value={getPercentage(
                    aggregatedAppealResponse?.amount_funded_dref_included,
                    aggregatedAppealResponse?.amount_requested_dref_included,
                )}
                format="percent"
                label={strings.regionKeyFiguresFundingCoverageLabel}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<TargetedPopulationIcon />}
                value={aggregatedAppealResponse?.target_population}
                format="compact"
                label={strings.regionKeyFiguresTargetedPopulationLabel}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<AppealsTwoIcon />}
                value={regionResponse?.country_plan_count}
                format="compact"
                label={strings.regionKeyFiguresCountryPlansLabel}
            />
        </ListView>
    );
}

export default RegionKeyFigures;
