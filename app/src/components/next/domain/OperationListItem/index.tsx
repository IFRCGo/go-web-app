import { useContext } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    LastUpdated,
} from '@ifrc-go/ui/next';

import DomainContext from '#contexts/domain';
import {
    type GoApiResponse,
    useLazyRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EventResponse = GoApiResponse<'/api/v2/event/'>;
type EventListItem = NonNullable<EventResponse['results']>[number];

interface Props {
    eventItem: EventListItem;
    /** Called once the operation is unfollowed */
    onUnfollow: () => void;
}

/** An operation the user follows, with its last update and an action to unfollow it */
function OperationListItem(props: Props) {
    const {
        eventItem: {
            id,
            name,
            updated_at,
        },
        onUnfollow,
    } = props;

    const strings = useTranslation(i18n);
    const { invalidate } = useContext(DomainContext);

    const {
        pending: removeSubscriptionPending,
        trigger: triggerRemoveSubscription,
    } = useLazyRequest({
        method: 'POST',
        body: (eventId: number) => ([{
            value: eventId,
        }]),
        url: '/api/v2/del_subscription/',
        onSuccess: () => {
            onUnfollow();
            invalidate('user-me');
        },
    });

    return (
        <Card
            // FIXME: link the heading to the emergency
            heading={name}
            withCompactHeading
            withoutHeaderBorder
            actions={(
                <Button
                    name={id}
                    onClick={triggerRemoveSubscription}
                    disabled={removeSubscriptionPending}
                >
                    {strings.operationListItemUnfollowButtonLabel}
                </Button>
            )}
        >
            <LastUpdated date={updated_at} />
        </Card>
    );
}

export default OperationListItem;
