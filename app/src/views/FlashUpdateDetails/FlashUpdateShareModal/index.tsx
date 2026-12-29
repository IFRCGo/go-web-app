import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Dialog,
    Message,
    SelectInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    stringNameSelector,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import useAlert from '#hooks/useAlert';
import useInputState from '#hooks/useInputState';
import {
    type GoApiBody,
    type GoApiResponse,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type ShareRequestBody = GoApiBody<'/api/v2/share-flash-update/', 'POST'>;
type Donor = NonNullable<GoApiResponse<'/api/v2/donor/'>['results']>[number];

function donorLabelSelector(donor: Donor) {
    return donor.organization_name ?? '--';
}

interface Props {
    id: number;
    onClose: () => void;
}

function FlashUpdateShareModal(props: Props) {
    const {
        id,
        onClose,
    } = props;

    const strings = useTranslation(i18n);

    const [donors, setDonors] = useInputState<number[] | undefined>(undefined);
    const [donorGroups, setDonorGroups] = useInputState<number[] | undefined>(undefined);
    const alert = useAlert();

    const {
        pending: donorResponsePending,
        response: donorResponse,
    } = useRequest({
        url: '/api/v2/donor/',
    });

    const {
        pending: donorGroupResponsePending,
        response: donorGroupResponse,
    } = useRequest({
        url: '/api/v2/donor-group/',
    });

    const {
        pending: sharePending,
        trigger: triggerShare,
        error: shareError,
    } = useLazyRequest({
        method: 'POST',
        body: (ctx: ShareRequestBody) => ctx,
        url: '/api/v2/share-flash-update/',
        onSuccess: () => {
            alert.show(
                strings.flashUpdateSharedSuccessfully,
                { variant: 'success' },
            );
            onClose();
        },
    });

    const hasDonorOrDonorGroup = (donors && donors.length > 0)
        || (donorGroups && donorGroups.length > 0);

    const handleShareButtonClick = useCallback(
        () => {
            triggerShare({
                flash_update: id,
                donors,
                donor_groups: donorGroups,
            });
        },
        [triggerShare, id, donors, donorGroups],
    );

    const pending = sharePending || donorResponsePending || donorGroupResponsePending;

    return (
        <Dialog
            heading={strings.flashUpdateShareTitle}
            onClose={onClose}
            withoutCloseOnEscape
            footerActions={(
                <Button
                    name={undefined}
                    onClick={handleShareButtonClick}
                    disabled={!hasDonorOrDonorGroup || pending}
                >
                    {strings.flashUpdateShareButtonLabel}
                </Button>
            )}
            pending={pending}
        >
            {isDefined(shareError) && (
                <Message
                    status="negative"
                    description={shareError.value.messageForNotification}
                />
            )}
            <SelectInput
                name={undefined}
                label={strings.flashUpdateSelectDonors}
                multiple
                value={donors}
                onChange={setDonors}
                options={donorResponse?.results}
                keySelector={numericIdSelector}
                labelSelector={donorLabelSelector}
            />
            <SelectInput
                name={undefined}
                label={strings.flashUpdateSelectDonorsGroup}
                multiple
                value={donorGroups}
                onChange={setDonorGroups}
                options={donorGroupResponse?.results}
                keySelector={numericIdSelector}
                labelSelector={stringNameSelector}
            />
        </Dialog>
    );
}

export default FlashUpdateShareModal;
