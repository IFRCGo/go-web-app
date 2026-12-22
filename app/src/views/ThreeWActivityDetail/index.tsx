import { useParams } from 'react-router-dom';
import { PencilFillIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DataDisplayList,
    DateDisplay,
    Message,
    Section,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import DetailsFailedToLoadMessage from '#components/next/domain/DetailsFailedToLoadMessage';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import { getUserName } from '#utils/domain/user';
import { useRequest } from '#utils/restRequest';

import ActivityListItem from './ActivityListItem';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { activityId } = useParams<{ activityId: string }>();

    const {
        pending: fetchingActivity,
        response: activityResponse,
        error: activityResponseError,
    } = useRequest({
        skip: isNotDefined(activityId),
        url: '/api/v2/emergency-project/{id}/',
        pathVariables: isDefined(activityId) ? {
            id: Number(activityId),
        } : undefined,
    });

    const {
        response: optionsResponse,
    } = useRequest({
        url: '/api/v2/emergency-project/options/',
    });

    const heading = activityResponse?.title || strings.activityHeading;
    const modifiedAt = activityResponse?.modified_at;
    const modifiedBy = activityResponse?.modified_by_details;
    const eventId = activityResponse?.event;
    const eventName = activityResponse?.event_details?.name;
    const countryId = activityResponse?.country;
    const countryName = activityResponse?.country_details?.name;
    const districtsName = activityResponse?.districts_details
        ?.map((district) => district.name)
        .join(', ');
    const startDate = activityResponse?.start_date;
    const statusName = activityResponse?.status_display;
    const activityLead = activityResponse?.activity_lead;
    const activityLeadName = activityResponse?.activity_lead_display;

    // activity_lead = deployed_eru
    const eruNationalSocietyName = activityResponse?.deployed_eru_details
        ?.eru_owner_details
        ?.national_society_country_details
        ?.society_name;

    // activity_lead = national_society
    const nationalSocietyName = activityResponse?.reporting_ns_details?.society_name;

    const supplyMapping = listToMap(
        optionsResponse?.actions?.flatMap(
            (detail) => detail.supplies_details,
        ).filter(isDefined),
        (detail) => detail.id,
        (detail) => detail,
    );

    const shouldHideDetails = fetchingActivity
        || isDefined(activityResponseError);

    return (
        <Page
            title={strings.activityPageTitle}
            heading={heading}
            actions={(
                <Link
                    to="threeWActivityEdit"
                    urlParams={{ activityId }}
                    before={<PencilFillIcon />}
                    variant="secondary"
                    disabled={shouldHideDetails}
                >
                    {strings.emergencyEdit}
                </Link>
            )}
            description={!shouldHideDetails && (
                resolveToComponent(
                    strings.emergencyLastModifiedOnTitle,
                    {
                        date: <DateDisplay value={modifiedAt} />,
                        user: getUserName(modifiedBy),
                    },
                )
            )}
        >
            {fetchingActivity && (
                <Message pending />
            )}
            {isDefined(activityResponseError) && (
                <DetailsFailedToLoadMessage
                    description={activityResponseError.value.messageForNotification}
                />
            )}
            {!shouldHideDetails && (
                <>
                    <DataDisplayList>
                        <DataDisplay
                            label={strings.emergencyIFRCSupportedOperation}
                            value={(
                                <Link
                                    to="emergencyOverview"
                                    urlParams={{ emergencyId: eventId }}
                                    variant="underline"
                                >
                                    {eventName}
                                </Link>
                            )}
                        />
                        <DataDisplay
                            label={strings.emergencyCountry}
                            value={(
                                <Link
                                    to="countriesLayout"
                                    urlParams={{ countryId }}
                                    variant="underline"
                                >
                                    {countryName}
                                </Link>
                            )}
                        />
                        <DataDisplay
                            label={strings.emergencyProvince}
                            value={districtsName}
                        />
                        <DataDisplay
                            label={strings.emergencyStartDate}
                            value={startDate}
                            valueType="date"
                        />
                        <DataDisplay
                            label={strings.emergencyStatus}
                            value={statusName}
                        />
                        <DataDisplay
                            label={strings.emergencyActivityLead}
                            value={activityLeadName}
                        />
                        {activityLead === 'deployed_eru' && (
                            <DataDisplay
                                label={strings.emergencyERU}
                                value={eruNationalSocietyName}
                            />
                        )}
                        {activityLead === 'national_society' && (
                            <DataDisplay
                                label={strings.emergencyNationalSociety}
                                value={nationalSocietyName}
                            />
                        )}
                    </DataDisplayList>
                    <Section
                        heading={strings.emergencyActivities}
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'md' }}
                    >
                        {activityResponse?.activities?.map((activity) => (
                            <ActivityListItem
                                key={activity.id}
                                activityItem={activity}
                                supplyMapping={supplyMapping}
                            />
                        ))}
                    </Section>
                </>
            )}
        </Page>
    );
}

Component.displayName = 'ThreeWActivityDetail';
