import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';

import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type CountryResponse = NonNullable<GoApiResponse<'/api/v2/country/{id}/'>>
interface Props {
    initiative: NonNullable<CountryResponse['initiatives']>[number];
}

function InitiativeCard(props: Props) {
    const { initiative } = props;

    const strings = useTranslation(i18n);

    return (
        <Card
            heading={initiative.title}
            description={resolveToString(
                strings.initiativeFund,
                { fundType: initiative.fund_type },
            )}
            footer={(
                <DataDisplay
                    label={strings.initiativeCategoriesTitle}
                    value={initiative.categories}
                    valueType="text"
                    variant="strong-value"
                />
            )}
            withSeparatedFooter
            withEllipsizedHeading
            withCompactHeading
            layout="grid"
            layoutOptions={{ minColumnSize: 'xs' }}
        >
            <DataDisplay
                value={resolveToString(
                    strings.initiativeYearApprovedAndDuration,
                    {
                        yearApproved: initiative.year,
                        duration: initiative.funding_period,
                    },
                )}
                valueType="text"
                description={strings.initiativeYearApprovedTitle}
                variant="strong-value"
            />
            <DataDisplay
                value={initiative.allocation}
                valueType="number"
                description={strings.initiativeAllocationTitle}
                variant="strong-value"
            />
        </Card>
    );
}

export default InitiativeCard;
