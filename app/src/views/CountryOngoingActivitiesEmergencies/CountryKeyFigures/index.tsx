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

import i18n from './i18n.json';

interface Props {
    data: {
        active_drefs: number | null;
        active_appeals: number | null;
        target_population: number | null;
        amount_requested: number | null;
        amount_requested_dref_included: number | null;
        amount_funded: number | null;
        amount_funded_dref_included: number | null;
    }
}

function CountryKeyFigures(props: Props) {
    const { data } = props;
    const strings = useTranslation(i18n);

    return (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 5 }}
        >
            <KeyFigureCard
                icon={<DrefIcon />}
                value={data.active_drefs}
                info={strings.countryOngoingActivitiesKeyFiguresDref}
                label={strings.activeDrefOperationsLabel}
            />
            <KeyFigureCard
                icon={<AppealsIcon />}
                value={data.active_appeals}
                info={strings.countryOngoingActivitiesFigureAppealDescription}
                label={strings.countryOngoingActivitiesKeyFiguresActiveAppeals}
            />
            <KeyFigureCard
                icon={<TargetedPopulationIcon />}
                value={data.target_population}
                format="compact"
                label={strings.countryOngoingActivitiesKeyFiguresTargetPop}
            />
            <KeyFigureCard
                icon={<FundingIcon />}
                value={data.amount_requested_dref_included}
                format="compact"
                label={strings.countryOngoingActivitiesKeyFiguresBudget}
            />
            <KeyFigureCard
                icon={<FundingCoverageIcon />}
                value={getPercentage(
                    data.amount_funded_dref_included,
                    data.amount_requested_dref_included,
                )}
                format="percent"
                label={strings.countryOngoingActivitiesKeyFiguresAppealsFunding}
            />
        </ListView>
    );
}

export default CountryKeyFigures;
