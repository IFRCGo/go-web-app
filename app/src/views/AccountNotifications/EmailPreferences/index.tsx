import {
    useCallback,
    useState,
} from 'react';
import {
    AddLineIcon,
    DeleteBinTwoLineIcon,
    PencilLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    DataDisplay,
    DataDisplayList,
    Section,
    useDialogState,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import useUserMe from '#hooks/domain/useUserMe';
import useAlert from '#hooks/useAlert';
import {
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';

import SubscriptionModal from './SubscriptionModal';

import i18n from './i18n.json';

function EmailPreferences() {
    const user = useUserMe();
    const strings = useTranslation(i18n);
    const alert = useAlert();

    const {
        response: subscriptionListResponse,
        pending: subscriptionListPending,
        retrigger: refetchSubscriptionList,
    } = useRequest<'/api/v2/alert-subscription/'>({
        url: '/api/v2/alert-subscription/',
        method: 'GET',
        // NOTE: the cards stay mounted while the list reloads after an edit,
        // so the focus can go back to their Edit button
        preserveResponse: true,
    });

    const {
        pending: subscriptionDeletePending,
        trigger: deleteSubscription,
    } = useLazyRequest({
        method: 'DELETE',
        url: '/api/v2/alert-subscription/{id}/',
        pathVariables: ({ id }) => ({ id }),
        onSuccess: () => {
            refetchSubscriptionList();
            alert.show(
                strings.subscriptionDeletedSuccessMessage,
                { variant: 'success' },
            );
        },
        onFailure: () => {
            alert.show(
                strings.subscriptionDeletedFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const subscriptionList = subscriptionListResponse?.results;

    const subscriptionDialog = useDialogState();
    const [activeSubscriptionId, setActiveSubscriptionId] = useState<number | undefined>();

    const handleSubscriptionModalClose = useCallback(
        () => {
            refetchSubscriptionList();
            setActiveSubscriptionId(undefined);
            subscriptionDialog.close();
        },
        [refetchSubscriptionList, setActiveSubscriptionId, subscriptionDialog],
    );

    const handleSubscriptionEditClick = useCallback(
        (subId: number) => {
            subscriptionDialog.open();
            setActiveSubscriptionId(subId);
        },
        [subscriptionDialog, setActiveSubscriptionId],
    );

    const handleSubscriptionDelete = useCallback(
        (subId: number) => {
            deleteSubscription({ id: subId });
        },
        [deleteSubscription],
    );

    const handleSubscriptionAddClick = useCallback(
        () => {
            subscriptionDialog.open();
            setActiveSubscriptionId(undefined);
        },
        [subscriptionDialog, setActiveSubscriptionId],
    );

    return (
        <>
            <Section
                heading={strings.heading}
                description={strings.description}
                actions={(
                    <Button
                        name={undefined}
                        onClick={handleSubscriptionAddClick}
                        before={<AddLineIcon />}
                    >
                        {strings.addSubscriptionLabel}
                    </Button>
                )}
                pending={subscriptionListPending}
                empty={isNotDefined(subscriptionList) || subscriptionList.length === 0}
                messages={{ empty: strings.emptyMessage }}
            >
                {subscriptionList?.map((item) => (
                    <Card
                        key={item.id}
                        heading={item.title}
                        withCompactHeading
                        actions={(
                            <>
                                <Button
                                    name={item.id}
                                    onClick={handleSubscriptionEditClick}
                                    variant="tertiary"
                                    before={<PencilLineIcon />}
                                >
                                    {strings.editSubscriptionLabel}
                                </Button>
                                <Button
                                    name={item.id}
                                    onConfirm={handleSubscriptionDelete}
                                    confirmHeading={strings.deleteSubscriptionConfirmationHeading}
                                    confirmMessage={strings.deleteSubscriptionConfirmationMessage}
                                    variant="tertiary"
                                    before={<DeleteBinTwoLineIcon />}
                                    disabled={subscriptionDeletePending}
                                >
                                    {strings.deleteSubscriptionLabel}
                                </Button>
                            </>
                        )}
                    >
                        <DataDisplayList layout="grid">
                            <DataDisplay
                                label={strings.alertFrequencies}
                                value={isDefined(item.alert_per_day)
                                    ? item.alert_per_day_display
                                    : strings.unlimitedOption}
                            />
                            <DataDisplay
                                label={strings.regions}
                                value={item.regions_detail.map((region) => region.name).join(', ')}
                            />
                            <DataDisplay
                                label={strings.countries}
                                value={item.countries_detail.map((country) => country.name).join(', ')}
                            />
                            <DataDisplay
                                label={strings.disasters}
                                value={item.hazard_types_detail.map((hazard) => hazard.name).join(', ')}
                            />
                        </DataDisplayList>
                    </Card>
                ))}
            </Section>
            {subscriptionDialog.isOpen && isDefined(user?.id) && (
                <SubscriptionModal
                    onClose={handleSubscriptionModalClose}
                    subscriptionId={activeSubscriptionId}
                    userId={user.id}
                />
            )}
        </>
    );
}

export default EmailPreferences;
