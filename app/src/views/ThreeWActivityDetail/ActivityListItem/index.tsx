import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    DataDisplayList,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type ProjectItem = NonNullable<GoApiResponse<'/api/v2/emergency-project/'>['results']>[number];
type ActivityItem = NonNullable<ProjectItem['activities']>[number];

interface Props {
    activityItem: ActivityItem;
    supplyMapping: {
        [key: number]: { id: number, title: string };
    } | undefined;
}

function ActivityListItem(props: Props) {
    const {
        activityItem,
        supplyMapping,
    } = props;

    const strings = useTranslation(i18n);

    const {
        action_details,
        custom_action,
        custom_supplies,
        female_count,
        household_count,
        is_simplified_report,
        male_count,
        people_count,
        people_households,
        sector_details,
        supplies,
    } = activityItem;

    const showGenderCounts = isDefined(male_count) || isDefined(female_count);

    return (
        <Card
            heading={action_details?.title ?? custom_action}
            withCompactHeading
        >
            <DataDisplayList>
                <DataDisplay
                    label={strings.emergencySector}
                    value={sector_details?.title}
                />
                {is_simplified_report && people_households === 'people' && (
                    <>
                        {showGenderCounts && (
                            <>
                                <DataDisplay
                                    label={strings.emergencyMale}
                                    value={male_count}
                                    valueType="number"
                                />
                                <DataDisplay
                                    label={strings.emergencyFemale}
                                    value={female_count}
                                    valueType="number"
                                />
                            </>
                        )}
                        <DataDisplay
                            label={strings.emergencyTotalPeople}
                            value={people_count}
                            valueType="number"
                        />
                    </>
                )}
                {people_households === 'households' && (
                    <DataDisplay
                        label={strings.emergencyTotalHouseholds}
                        value={household_count}
                        valueType="number"
                    />
                )}
            </DataDisplayList>
            {/* TODO: only show if action type and not cash type */}
            {isDefined(supplies) && Object.keys(supplies).length > 0 && (
                <DataDisplay
                    label={strings.emergencySupplies}
                    layout="block"
                    value={(
                        <DataDisplayList variant="plain">
                            {Object.entries(supplies).map(([supply, value]) => (
                                <DataDisplay
                                    key={supply}
                                    label={supplyMapping?.[Number(supply)]?.title}
                                    value={value}
                                    valueType="number"
                                />
                            ))}
                        </DataDisplayList>
                    )}
                />
            )}
            {/* TODO: only show if custom type or action type and not cash type */}
            {Object.keys(custom_supplies).length > 0 && (
                <DataDisplay
                    label={strings.emergencyCustomSupplies}
                    layout="block"
                    value={(
                        <DataDisplayList variant="plain">
                            {Object.entries(custom_supplies).map(([supply, value]) => (
                                <DataDisplay
                                    key={supply}
                                    label={supply}
                                    value={value}
                                    valueType="number"
                                />
                            ))}
                        </DataDisplayList>
                    )}
                />
            )}
        </Card>
    );
}

export default ActivityListItem;
