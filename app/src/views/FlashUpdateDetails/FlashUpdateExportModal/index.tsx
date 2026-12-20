import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Dialog,
    Message,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

interface Props {
    id: number;
    onClose: () => void;
}

function FlashUpdateExportModal(props: Props) {
    const {
        id,
        onClose,
    } = props;

    const strings = useTranslation(i18n);

    const {
        pending: exportPending,
        response: exportResponse,
        error: exportResponseError,
    } = useRequest({
        url: '/api/v2/export-flash-update/{id}/',
        pathVariables: { id: String(id) },
        shouldRetry: (retryParams, run) => {
            if (retryParams.errored || run > 10) {
                return -1;
            }

            if (retryParams.value.status === 'ready') {
                return -1;
            }

            return 3000;
        },
    });

    return (
        <Dialog
            heading={strings.flashUpdateExportTitle}
            onClose={onClose}
        >
            {exportPending && (
                <Message
                    pending
                    heading={strings.flashUpdateWaiting}
                />
            )}
            {isDefined(exportResponseError) && (
                <Message
                    status="negative"
                    heading={strings.flashUpdateExportFailed}
                    description={exportResponseError.value.messageForNotification}
                />
            )}
            {isDefined(exportResponse) && (
                <Message
                    status="positive"
                    heading={strings.flashUpdateExportCompleted}
                    description={strings.flashUpdateExportCompletedDescription}
                    actions={(
                        <Link
                            href={exportResponse.url}
                            variant="primary"
                            external
                        >
                            {strings.flashUpdateDownload}
                        </Link>
                    )}
                />
            )}
        </Dialog>
    );
}

export default FlashUpdateExportModal;
