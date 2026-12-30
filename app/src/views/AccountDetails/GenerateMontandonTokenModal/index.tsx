import { useCallback } from 'react';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    Dialog,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useInputState from '#hooks/useInputState';
import { useLazyRequest } from '#utils/restRequest';

import TokenDetails from '../TokenDetails';

import i18n from './i18n.json';

const MIN_TITLE_LENGTH = 3;

interface Props {
    onClose: () => void;
    onCreate: () => void;
}

function GenerateMontandonTokenModal(props: Props) {
    const { onClose, onCreate } = props;
    const [accepted, { setTrue: setAcceptedTrue }] = useBooleanState(false);
    const strings = useTranslation(i18n);

    const [tokenTitle, setTokenTitle] = useInputState<string | undefined>(undefined);

    const {
        pending: tokenPending,
        response: tokenResponse,
        error: tokenError,
        trigger: triggerGenerateTokenRequest,
    } = useLazyRequest({
        method: 'POST',
        url: '/api/v2/external-token/',
        body: (context: string) => ({
            title: context,
            expire_timestamp: undefined,
        }),
        onSuccess: onCreate,
    });

    const handleAcceptAndGenerateClick = useCallback(
        (title: string | undefined) => {
            if (isDefined(title) && title.length >= MIN_TITLE_LENGTH) {
                setAcceptedTrue();
                triggerGenerateTokenRequest(title);
            }
        },
        [setAcceptedTrue, triggerGenerateTokenRequest],
    );

    const titleTooShort = isNotDefined(tokenTitle)
        || tokenTitle.trim().length < MIN_TITLE_LENGTH;

    return (
        <Dialog
            heading={strings.title}
            onClose={onClose}
            withoutCloseOnEscape
            description={!accepted && resolveToComponent(
                strings.description,
                {
                    termsLink: (
                        <Link
                            to="termsAndConditions"
                            variant="underline"
                            withLinkIcon
                        >
                            {strings.termsAndConditionLabel}
                        </Link>
                    ),
                },
            )}
            footerActions={accepted ? (
                <Button
                    name={undefined}
                    onClick={onClose}
                >
                    {strings.doneButtonLabel}
                </Button>
            ) : (
                <>
                    <Button
                        name={undefined}
                        onClick={onClose}
                    >
                        {strings.cancelButtonLabel}
                    </Button>
                    <Button
                        name={tokenTitle}
                        onClick={handleAcceptAndGenerateClick}
                        disabled={titleTooShort}
                        variant="primary"
                    >
                        {strings.acceptButtonLabel}
                    </Button>
                </>
            )}
            pending={tokenPending}
            errored={isDefined(tokenError)}
            messages={{ errored: tokenError?.value.messageForNotification }}
        >
            {!accepted && (
                <TextInput
                    name="tokenTitle"
                    label={strings.titleInputLabel}
                    value={tokenTitle}
                    onChange={setTokenTitle}
                    hint={resolveToString(
                        strings.titleInputHint,
                        { minCharacters: MIN_TITLE_LENGTH },
                    )}
                    placeholder={strings.titleInputPlaceholder}
                />
            )}
            {accepted && (
                <>
                    <TokenDetails data={tokenResponse} />
                    <Description variant="brand">
                        {strings.tokenNote}
                    </Description>
                </>
            )}
        </Dialog>
    );
}

export default GenerateMontandonTokenModal;
