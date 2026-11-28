import {
    useContext,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createActionColumn,
    createDateColumn,
    createLinkColumn,
    createNumberColumn,
    createStringColumn,
    ListView,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    sumSafe,
} from '@ifrc-go/ui/utils';

import ThreeWDecommissionMessage from '#components/next/domain/ThreeWDecommissionMessage';
import Link from '#components/next/Link';
import UserContext from '#contexts/user';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { createCountryColumn } from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import ThreeWTableActions, { type Props as ThreeWTableActionsProps } from './ThreeWTableActions';

import i18n from './i18n.json';

type ActivitiesResponse = GoApiResponse<'/api/v2/emergency-project/'>;
type ActivityListItem = NonNullable<ActivitiesResponse['results']>[number];

function getPeopleReachedInActivity(activity: NonNullable<ActivityListItem['activities']>[number]) {
    const {
        is_simplified_report,

        people_count,
        male_0_1_count,
        male_2_5_count,
        male_6_12_count,
        male_13_17_count,
        male_18_59_count,
        male_60_plus_count,
        male_unknown_age_count,

        female_0_1_count,
        female_2_5_count,
        female_6_12_count,
        female_13_17_count,
        female_18_59_count,
        female_60_plus_count,
        female_unknown_age_count,

        other_0_1_count,
        other_2_5_count,
        other_6_12_count,
        other_13_17_count,
        other_18_59_count,
        other_60_plus_count,
        other_unknown_age_count,
    } = activity;

    if (is_simplified_report === true) {
        return people_count ?? 0;
    }

    if (is_simplified_report === false) {
        return sumSafe([
            male_0_1_count,
            male_2_5_count,
            male_6_12_count,
            male_13_17_count,
            male_18_59_count,
            male_60_plus_count,
            male_unknown_age_count,

            female_0_1_count,
            female_2_5_count,
            female_6_12_count,
            female_13_17_count,
            female_18_59_count,
            female_60_plus_count,
            female_unknown_age_count,

            other_0_1_count,
            other_2_5_count,
            other_6_12_count,
            other_13_17_count,
            other_18_59_count,
            other_60_plus_count,
            other_unknown_age_count,
        ]);
    }

    return undefined;
}

function getPeopleReached(activity: ActivityListItem) {
    const peopleReached = sumSafe(activity?.activities?.map(getPeopleReachedInActivity));

    return peopleReached;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { userAuth: userDetails } = useContext(UserContext);

    const filterState = useFilterState<object>({
        filter: {},
        pageSize: 5,
    });
    const {
        limit,
        offset,
    } = filterState;

    const {
        response: activityResponse,
        pending: activityResponsePending,
    } = useRequest({
        url: '/api/v2/emergency-project/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            user: userDetails?.id,
        },
    });

    const getRouteHref = useRouteHref();

    const activityColumns = useMemo(
        () => ([
            createStringColumn<ActivityListItem, number>(
                'national_society_eru',
                strings.threeWNationalSociety,
                (item) => (
                    item.activity_lead === 'deployed_eru'
                        ? item.deployed_eru_details
                            ?.eru_owner_details
                            ?.national_society_country_details
                            ?.society_name
                        : item.reporting_ns_details?.society_name
                ),
                { width: 'sm' },
            ),
            createLinkColumn<ActivityListItem, number>(
                'title',
                strings.threeWEmergencyTitle,
                (item) => item.title,
                (item) => getRouteHref({
                    to: 'threeWActivityDetail',
                    urlParams: { activityId: item.id },
                }),
                { stretch: true },
            ),
            createDateColumn<ActivityListItem, number>(
                'start_date',
                strings.threeWEmergencyStartDate,
                (item) => item.start_date,
            ),
            createCountryColumn<ActivityListItem, number>(
                'country',
                strings.threeWEmergencyCountryName,
                (item) => item.country_details,
                getRouteHref,
            ),
            createStringColumn<ActivityListItem, number>(
                'districts',
                strings.threeWEmergencyRegion,
                (item) => item.districts_details.map((district) => district.name).join(', '),
                { width: 'sm' },
            ),
            createStringColumn<ActivityListItem, number>(
                'status',
                strings.threeWEmergencyStatus,
                (item) => item.status_display,
                { width: 'xs' },
            ),
            createNumberColumn<ActivityListItem, number>(
                'people_reached',
                strings.threeWEmergencyServices,
                (item) => getPeopleReached(item),
                { width: 'sm' },
            ),
            createActionColumn<ActivityListItem, number, ThreeWTableActionsProps>(
                'actions',
                {
                    renderer: ThreeWTableActions,
                    rendererParams: (activityId) => ({ activityId }),
                },
            ),
        ]),
        [
            getRouteHref,
            strings.threeWNationalSociety,
            strings.threeWEmergencyTitle,
            strings.threeWEmergencyStartDate,
            strings.threeWEmergencyCountryName,
            strings.threeWEmergencyRegion,
            strings.threeWEmergencyStatus,
            strings.threeWEmergencyServices,
        ],
    );

    return (
        <ListView
            layout="block"
            spacing="3xl"
        >
            <ThreeWDecommissionMessage />
            <Section
                heading={strings.threeWActivities}
                actions={(
                    <Link
                        to="allThreeWActivity"
                        variant="underline"
                        withLinkIcon
                    >
                        {strings.threeWViewAllActivityLabel}
                    </Link>
                )}
                list={{
                    state: filterState,
                    response: activityResponse,
                    pending: activityResponsePending,
                }}
            >
                <Table
                    caption={strings.threeWActivities}
                    data={activityResponse?.results}
                    columns={activityColumns}
                    keySelector={numericIdSelector}
                />
            </Section>
        </ListView>
    );
}

Component.displayName = 'AccountThreeWForms';
