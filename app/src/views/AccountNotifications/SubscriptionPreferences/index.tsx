import {
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Checkbox,
    Checklist,
    FieldGroup,
    Section,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    stringNameSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    listToGroupList,
} from '@togglecorp/fujs';
import { type EntriesAsList } from '@togglecorp/toggle-form';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DomainContext from '#contexts/domain';
import { type components } from '#generated/types';
import useDisasterTypes from '#hooks/domain/useDisasterType';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useUserMe from '#hooks/domain/useUserMe';
import useAlert from '#hooks/useAlert';
import {
    SUBSCRIPTION_COUNTRY,
    SUBSCRIPTION_DISASTER_TYPE,
    SUBSCRIPTION_FOLLOWED_EVENTS,
    SUBSCRIPTION_GENERAL,
    SUBSCRIPTION_NEW_EMERGENCIES,
    SUBSCRIPTION_NEW_OPERATIONS,
    SUBSCRIPTION_PER_DUE_DATE,
    SUBSCRIPTION_REGION,
    SUBSCRIPTION_SURGE_ALERT,
    SUBSCRIPTION_SURGE_DEPLOYMENT_MESSAGES,
    SUBSCRIPTION_WEEKLY_DIGEST,
} from '#utils/constants';
import {
    type GoApiBody,
    useLazyRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type RegionOption = components<'read'>['schemas']['ApiRegionNameEnum'];

function regionKeySelector(option: RegionOption) {
    return option.key;
}

interface Value {
    weeklyDigest?: boolean;
    newEmergencies?: boolean;
    newOperations?: boolean;
    general?: boolean;

    region?: number[];
    country?: number[];

    disasterType?: number[];

    surge?: boolean;
    // Deployment Messages
    surgeDM?: boolean;

    perDueDate?: boolean;

    followedEvent?: number[];
}

type UpdateSubscriptionBody = GoApiBody<'/api/v2/update_subscriptions/', 'POST'>;

function SubscriptionPreferences() {
    const disasterTypeOptions = useDisasterTypes();
    const user = useUserMe();
    const alert = useAlert();
    const strings = useTranslation(i18n);
    const { api_region_name: regionOptions } = useGlobalEnums();
    const { invalidate } = useContext(DomainContext);

    const [value, setValue] = useState<Value>({});
    const { trigger: updateUserSubscription } = useLazyRequest({
        url: '/api/v2/update_subscriptions/',
        method: 'POST',
        body: (ctx: UpdateSubscriptionBody) => ctx,
        onSuccess: () => {
            alert.show(
                strings.subscriptionPreferencesUpdatedMessage,
                { variant: 'success' },
            );
            invalidate('user-me');
        },
        // TODO: handle failure
    });

    // NOTE: Setting initial value from userMe
    useEffect(
        () => {
            if (!user) {
                return;
            }

            const groupedSubscriptions = listToGroupList(
                user.subscription ?? [],
                (sub) => sub.rtype ?? '-1',
            );

            const weeklyDigest = isDefined(
                groupedSubscriptions[SUBSCRIPTION_WEEKLY_DIGEST]?.[0],
            );
            const newEmergencies = isDefined(
                groupedSubscriptions[SUBSCRIPTION_NEW_EMERGENCIES]?.[0],
            );
            const newOperations = isDefined(
                groupedSubscriptions[SUBSCRIPTION_NEW_OPERATIONS]?.[0],
            );
            const general = isDefined(
                groupedSubscriptions[SUBSCRIPTION_GENERAL]?.[0],
            );
            const surge = isDefined(
                groupedSubscriptions[SUBSCRIPTION_SURGE_ALERT]?.[0],
            );
            const surgeDM = isDefined(
                groupedSubscriptions[SUBSCRIPTION_SURGE_DEPLOYMENT_MESSAGES]?.[0],
            );
            const perDueDate = isDefined(
                groupedSubscriptions[SUBSCRIPTION_PER_DUE_DATE]?.[0],
            );

            const region = groupedSubscriptions[SUBSCRIPTION_REGION]?.map(
                (record) => record.region,
            ).filter(isDefined) ?? [];
            const country = groupedSubscriptions[SUBSCRIPTION_COUNTRY]?.map(
                (record) => record.country,
            ).filter(isDefined) ?? [];
            const disasterType = groupedSubscriptions[SUBSCRIPTION_DISASTER_TYPE]?.map(
                (record) => record.dtype,
            ).filter(isDefined) ?? [];
            const followedEvent = groupedSubscriptions[SUBSCRIPTION_FOLLOWED_EVENTS]?.map(
                (record) => record.event,
            ).filter(isDefined) ?? [];

            // FIXME(frozenhelium): Initialises form state from server data; once only
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setValue({
                weeklyDigest,
                newEmergencies,
                newOperations,
                general,
                region,
                country,
                disasterType,
                surge,
                surgeDM,
                perDueDate,
                followedEvent,
            });
        },
        [user],
    );

    const handleChange = useCallback(
        (...args: EntriesAsList<Value>) => {
            const [val, key] = args;
            setValue((prevValue): Value => ({
                ...prevValue,
                [key]: val,
            }));
        },
        [setValue],
    );

    const handleUpdateButtonClick = useCallback(
        (fieldValues: Value) => {
            const fieldKeys = Object.keys(fieldValues) as (keyof Value)[];
            // NOTE: using flatMap gives an error
            const updates = fieldKeys.map(
                (fieldKey) => {
                    const fieldValue = fieldValues[fieldKey];

                    if (typeof fieldValue === 'boolean' && fieldValue === true) {
                        return [{
                            type: fieldKey,
                            value: fieldValue,
                        }];
                    }

                    if (Array.isArray(fieldValue) && fieldValue.length > 0) {
                        return fieldValue.map(
                            (subValue) => ({
                                type: fieldKey,
                                value: subValue,
                            }),
                        );
                    }

                    return [];
                },
            ).flat();

            // FIXME: fix typing in server (low priority)
            updateUserSubscription(updates as never);
        },
        [updateUserSubscription],
    );

    return (
        <Section
            heading={strings.subscriptionPreferencesHeading}
            footerActions={(
                <Button
                    name={value}
                    onClick={handleUpdateButtonClick}
                    variant="primary"
                >
                    {strings.subscriptionUpdateButtonLabel}
                </Button>
            )}
        >
            <FieldGroup
                heading={strings.subscriptionNotificationTypesHeading}
                description={strings.subscriptionNotificationTypesDescription}
            >
                <Checkbox
                    name="weeklyDigest"
                    label={strings.subscriptionWeeklyDigestHeading}
                    description={strings.subscriptionWeeklyDigestDescription}
                    value={value.weeklyDigest}
                    onChange={handleChange}
                />
                <Checkbox
                    name="newEmergencies"
                    label={strings.subscriptionNewEmergenciesHeading}
                    description={strings.subscriptionNewEmergenciesDescription}
                    value={value.newEmergencies}
                    onChange={handleChange}
                />
                <Checkbox
                    name="newOperations"
                    label={strings.subscriptionNewOperationsHeading}
                    description={strings.subscriptionNewOperationsDescription}
                    value={value.newOperations}
                    onChange={handleChange}
                />
                <Checkbox
                    name="general"
                    label={strings.subscriptionGeneralAnnouncementsHeading}
                    value={value.general}
                    onChange={handleChange}
                />
            </FieldGroup>
            <FieldGroup
                heading={strings.subscriptionRegionalNotificationsHeading}
                description={strings.subscriptionRegionalNotificationsDescription}
            >
                <Checklist
                    name="region"
                    ariaLabel={strings.subscriptionRegionalNotificationsHeading}
                    options={regionOptions}
                    keySelector={regionKeySelector}
                    labelSelector={stringValueSelector}
                    value={value.region}
                    onChange={handleChange}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 5 }}
                />
            </FieldGroup>
            <FieldGroup
                heading={strings.subscriptionCountryLevelNotificationsHeading}
                description={strings.subscriptionCountryLevelNotificationsDescription}
            >
                <CountrySelectInput
                    name="country"
                    ariaLabel={strings.subscriptionCountryLevelNotificationsHeading}
                    placeholder={strings.subscriptionCountryInputPlaceholder}
                    multiple
                    value={value.country}
                    onChange={handleChange}
                />
            </FieldGroup>
            <FieldGroup
                heading={strings.subscriptionDisasterTypesHeading}
                description={strings.subscriptionDisasterTypesDescription}
            >
                <Checklist
                    name="disasterType"
                    ariaLabel={strings.subscriptionDisasterTypesHeading}
                    options={disasterTypeOptions}
                    keySelector={numericIdSelector}
                    labelSelector={stringNameSelector}
                    value={value.disasterType}
                    onChange={handleChange}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 4 }}
                />
            </FieldGroup>
            <FieldGroup heading={strings.subscriptionSurgeNotificationsHeading}>
                <Checkbox
                    name="surge"
                    label={strings.subscriptionSurgeAlertCheckboxLabel}
                    value={value.surge}
                    onChange={handleChange}
                />
                <Checkbox
                    name="surgeDM"
                    label={strings.subscriptionSurgeDeploymentMessagesCheckboxLabel}
                    value={value.surgeDM}
                    onChange={handleChange}
                />
            </FieldGroup>
            <FieldGroup heading={strings.subscriptionOtherNotificationsHeading}>
                <Checkbox
                    name="perDueDate"
                    label={strings.subscriptionPerDueDateCheckboxLabel}
                    value={value.perDueDate}
                    onChange={handleChange}
                />
            </FieldGroup>
        </Section>
    );
}

export default SubscriptionPreferences;
