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
    finalReportId: number;
    onOverwriteButtonClick: (newModifiedAt: string | undefined) => void;
    onCancelButtonClick: (_: boolean) => void;
}

function ObsoletePayloadResolutionModal(props: Props) {
    const {
        finalReportId,
        onOverwriteButtonClick,
        onCancelButtonClick,
    } = props;

    const strings = useTranslation(i18n);

    const {
        pending: finalReportPending,
        response: finalReportResponse,
    } = useRequest({
        skip: isNotDefined(finalReportId),
        url: '/api/v2/dref-final-report/{id}/',
        pathVariables: isDefined(finalReportId) ? {
            id: String(finalReportId),
        } : undefined,
    });

    return (
        <Dialog
            heading={strings.drefChangesConflictWhileSaving}
            size="sm"
            pending={finalReportPending}
            footerActions={(
                <>
                    <Button
                        name={false}
                        onClick={onCancelButtonClick}
                    >
                        {strings.drefChangesCancelButton}
                    </Button>
                    <Button
                        name={finalReportResponse?.modified_at}
                        variant="primary"
                        disabled={finalReportPending}
                        onClick={onOverwriteButtonClick}
                    >
                        {strings.drefChangesOverwriteButton}
                    </Button>
                </>
            )}
        >
            {!finalReportPending && (
                <>
                    <Description>
                        {resolveToComponent(
                            strings.drefChangesNewerVersionMessage,
                            {
                                userName: (
                                    <Text variant="strong">
                                        {getUserName(finalReportResponse?.modified_by_details)}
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
