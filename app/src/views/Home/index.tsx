import {
    AppealsIcon,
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
import { isDefined } from '@togglecorp/fujs';

import ActiveOperationMap from '#components/domain/ActiveOperationMap';
import AppealsOverYearsChart from '#components/domain/AppealsOverYearsChart';
import AppealsTable from '#components/next/domain/AppealsTable';
import HighlightedOperations from '#components/next/domain/HighlightedOperations';
import Page from '#components/next/Page';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const {
        pending: aggregatedAppealPending,
        response: aggregatedAppealResponse,
    } = useRequest({
        url: '/api/v2/appeal/aggregated',
    });

    const keyFigures = (aggregatedAppealPending || isDefined(aggregatedAppealResponse)) && (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 5 }}
        >
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<DrefIcon />}
                value={aggregatedAppealResponse?.active_drefs}
                info={strings.keyFiguresDrefDescription}
                label={strings.homeKeyFiguresActiveDrefs}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<AppealsIcon />}
                value={aggregatedAppealResponse?.active_appeals}
                info={strings.keyFigureActiveAppealDescription}
                label={strings.homeKeyFiguresActiveAppeals}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<FundingIcon />}
                value={aggregatedAppealResponse?.amount_requested_dref_included}
                format="compact"
                label={strings.homeKeyFiguresBudget}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<FundingCoverageIcon />}
                value={getPercentage(
                    aggregatedAppealResponse?.amount_funded_dref_included,
                    aggregatedAppealResponse?.amount_requested_dref_included,
                )}
                format="percent"
                label={strings.homeKeyFiguresAppealsFunding}
            />
            <KeyFigureCard
                pending={aggregatedAppealPending}
                icon={<TargetedPopulationIcon />}
                value={aggregatedAppealResponse?.target_population}
                format="compact"
                label={strings.homeKeyFiguresTargetPop}
            />
        </ListView>
    );

    return (
        <Page
            title={strings.homeTitle}
            heading={strings.homeHeading}
            description={strings.homeDescription}
            info={keyFigures}
        >
            <HighlightedOperations variant="global" />
            <ActiveOperationMap
                variant="global"
                bbox={undefined}
                presentationModeAdditionalBeforeContent={keyFigures}
                mapTitle={strings.fullScreenHeading}
            />
            <AppealsTable variant="global" />
            <AppealsOverYearsChart />
        </Page>
    );
}

Component.displayName = 'Home';
