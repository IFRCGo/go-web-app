import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    Dialog,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { getUserName } from '#utils/domain/user';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

interface Props {
    opsUpdateId: number;
    onOverwriteButtonClick: (newModifiedAt: string | undefined) => void;
    onCancelButtonClick: (_: boolean) => void;
}

function ObsoletePayloadResolutionModal(props: Props) {
    const {
        opsUpdateId,
        onOverwriteButtonClick,
        onCancelButtonClick,
    } = props;

    const strings = useTranslation(i18n);

    const {
        pending: opsUpdatePending,
        response: opsUpdateResponse,
    } = useRequest({
        skip: isNotDefined(opsUpdateId),
        url: '/api/v2/dref-op-update/{id}/',
        pathVariables: isDefined(opsUpdateId) ? {
            id: String(opsUpdateId),
        } : undefined,
    });

    return (
        <Dialog
            heading={strings.drefChangesConflictWhileSaving}
            size="sm"
            pending={opsUpdatePending}
            footerActions={(
                <>
                    <Button
                        name={false}
                        onClick={onCancelButtonClick}
                    >
                        {strings.drefChangesCancelButton}
                    </Button>
                    <Button
                        name={opsUpdateResponse?.modified_at}
                        variant="primary"
                        disabled={opsUpdatePending}
                        onClick={onOverwriteButtonClick}
                    >
                        {strings.drefChangesOverwriteButton}
                    </Button>
                </>
            )}
        >
            {!opsUpdatePending && (
                <>
                    <Description>
                        {resolveToComponent(
                            strings.drefChangesNewerVersionMessage,
                            {
                                userName: (
                                    <Text variant="strong">
                                        {getUserName(opsUpdateResponse?.modified_by_details)}
                                    </Text>
                                ),
                            },
                        )}
                    </Description>
                    <Description>
                        {strings.drefChangesWillBeOverridden}
                    </Description>
                </>
            )}
        </Dialog>
    );
}

export default ObsoletePayloadResolutionModal;
