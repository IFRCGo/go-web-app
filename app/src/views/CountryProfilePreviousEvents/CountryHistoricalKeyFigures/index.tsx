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

import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type FigureData = GoApiResponse<'/api/v2/country/{id}/figure/'>;

interface Props {
    data: FigureData | undefined;
    pending?: boolean;
}

function CountryHistoricalKeyFigures(props: Props) {
    const {
        data,
        pending,
    } = props;
    const strings = useTranslation(i18n);

    return (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 5 }}
        >
            <KeyFigureCard
                pending={pending}
                icon={<DrefIcon />}
                value={data?.active_drefs}
                info={strings.keyFiguresDref}
                label={strings.countryHistoricalDREFOperations}
            />
            <KeyFigureCard
                pending={pending}
                icon={<AppealsIcon />}
                value={data?.active_appeals}
                info={strings.countryHistoricalFigureEmergencyAppealDescription}
                label={strings.keyFiguresEmergencyAppeals}
            />
            <KeyFigureCard
                pending={pending}
                icon={<TargetedPopulationIcon />}
                value={data?.target_population}
                format="compact"
                label={strings.keyFiguresTargetPopulation}
            />
            <KeyFigureCard
                pending={pending}
                icon={<FundingIcon />}
                value={data?.amount_requested_dref_included}
                format="compact"
                label={strings.keyFiguresFundingRequirements}
            />
            <KeyFigureCard
                pending={pending}
                icon={<FundingCoverageIcon />}
                value={getPercentage(
                    data?.amount_funded_dref_included,
                    data?.amount_requested_dref_included,
                )}
                format="percent"
                label={strings.keyFiguresAppealsFundingCoverage}
            />
        </ListView>
    );
}

export default CountryHistoricalKeyFigures;
