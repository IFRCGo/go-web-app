import {
    useContext,
    useMemo,
} from 'react';
import {
    Navigate,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { Message } from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import DomainContext from '#contexts/domain';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { invalidate } = useContext(DomainContext);

    const { emergencyId } = useParams<{ emergencyId: string }>();

    const body = useMemo(() => ([{
        type: 'followedEvent',
        value: emergencyId,
    }]), [emergencyId]);

    const {
        pending,
        error,
    } = useRequest({
        skip: isNotDefined(emergencyId),
        url: '/api/v2/add_subscription/',
        method: 'POST',
        body,
        onSuccess: () => {
            invalidate('user-me');
        },
    });

    if (pending) {
        return <Message heading={strings.emergencyFollowFollowingEvent} />;
    }

    if (error) {
        return <Message heading={strings.emergencyFollowEventError} />;
    }

    // FIXME: Add a wrapper around navigate
    return (
        <Navigate
            to={`/emergencies/${emergencyId}`}
            replace
        />
    );
}

Component.displayName = 'EmergencyFollow';
