import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    Dialog,
    Text,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { getUserName } from '#utils/domain/user';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

interface Props {
    drefId: number;
    onOverwriteButtonClick: (newModifiedAt: string | undefined) => void;
    onCancelButtonClick: (_: boolean) => void;
}

function ObsoletePayloadResolutionModal(props: Props) {
    const {
        drefId,
        onOverwriteButtonClick,
        onCancelButtonClick,
    } = props;

    const strings = useTranslation(i18n);

    const {
        pending: drefPending,
        response: drefResponse,
    } = useRequest({
        skip: isNotDefined(drefId),
        url: '/api/v2/dref/{id}/',
        pathVariables: isDefined(drefId) ? {
            id: String(drefId),
        } : undefined,
    });

    return (
        <Dialog
            heading={strings.drefChangesConflictWhileSaving}
            size="sm"
            pending={drefPending}
            footerActions={(
                <>
                    <Button
                        name={false}
                        onClick={onCancelButtonClick}
                    >
                        {strings.drefChangesCancelButton}
                    </Button>
                    <Button
                        name={drefResponse?.modified_at}
                        variant="primary"
                        disabled={drefPending}
                        onClick={onOverwriteButtonClick}
                    >
                        {strings.drefChangesOverwriteButton}
                    </Button>
                </>
            )}
        >
            {!drefPending && (
                <>
                    <Description>
                        {strings.drefConflictWhileSaving}
                        <Text variant="strong">
                            {getUserName(drefResponse?.modified_by_details)}
                        </Text>
                    </Description>
                    <Description>
                        {strings.drefChangesWillBeOverridden}
                    </Description>
                    <Description>
                        <Text variant="strong">
                            {strings.drefChangesNoteLabel}
                        </Text>
                        {strings.drefChangesWillBeOverridden}
                    </Description>
                </>
            )}
        </Dialog>
    );
}

export default ObsoletePayloadResolutionModal;
