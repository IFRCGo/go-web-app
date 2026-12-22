import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Section,
    TabPage,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import OperationListItem from '#components/next/domain/OperationListItem';
import { environment } from '#config';
import useFilterState from '#hooks/useFilterState';
import { useRequest } from '#utils/restRequest';

import EmailPreferences from './EmailPreferences';
import SubscriptionPreferences from './SubscriptionPreferences';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const subscribedEventsListState = useFilterState<object>({
        filter: {},
        pageSize: 5,
    });
    const {
        limit,
        offset,
    } = subscribedEventsListState;

    const {
        error: subscribedEventsResponseError,
        response: subscribedEventsResponse,
        pending: subscribedEventsResponsePending,
        retrigger: updateSubscribedEventsResponse,
    } = useRequest({
        url: '/api/v2/event/',
        query: {
            limit,
            offset,
            is_subscribed: true,
        },
        preserveResponse: true,
    });

    return (
        <TabPage>
            {environment !== 'production' && (
                <EmailPreferences />
            )}
            <Section
                heading={strings.operationFollowingHeading}
                list={{
                    state: subscribedEventsListState,
                    response: subscribedEventsResponse,
                    pending: subscribedEventsResponsePending,
                    errored: isDefined(subscribedEventsResponseError),
                }}
            >
                {subscribedEventsResponse?.results?.map((operation) => (
                    <OperationListItem
                        key={operation.id}
                        eventItem={operation}
                        onUnfollow={updateSubscribedEventsResponse}
                    />
                ))}
            </Section>
            <SubscriptionPreferences />
        </TabPage>
    );
}

Component.displayName = 'AccountNotifications';
