import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DateDisplay,
    ListView,
    Text,
} from '@ifrc-go/ui/next';

import { type CountryOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

type CapacityItem = NonNullable<NonNullable<CountryOutletContext['countryResponse']>['capacity']>[number];

interface Props {
    capacity: CapacityItem;
}

function OCACListItem(props: Props) {
    const {
        capacity,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <Card
            heading={
                `${capacity.assessment_type_display.toUpperCase()}
                ${strings.capacityListItemAssessment}`
            }
        >
            {/* NOTE: KeyFigure only shows numbers, so the date is laid out like one */}
            <ListView
                layout="block"
                spacing="4xs"
            >
                <Text
                    textSize="3xl"
                    variant="strong"
                >
                    <DateDisplay
                        value={capacity.submission_date}
                        format="MMM yyyy"
                    />
                </Text>
                <Text textSize="sm">
                    {strings.capacityListItemDateOfAssessment}
                </Text>
            </ListView>
        </Card>
    );
}

export default OCACListItem;
