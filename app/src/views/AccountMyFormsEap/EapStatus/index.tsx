import {
    useCallback,
    useState,
} from 'react';
import {
    ArrowRightFillIcon,
    UploadLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Alert,
    Button,
    Description,
    Dialog,
    FileInputButton,
    ListView,
    Menu,
    Text,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import MenuItem from '#components/next/MenuItem';
import { type components } from '#generated/types';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useAlert from '#hooks/useAlert';
import {
    EAP_STATUS_APPROVED,
    EAP_STATUS_NS_ADDRESSING_COMMENTS,
    EAP_STATUS_PROJECT_AGREEMENT_SIGNED,
    EAP_STATUS_TECHNICALLY_VALIDATED,
    EAP_STATUS_UNDER_DEVELOPMENT,
    EAP_STATUS_UNDER_REVIEW,
    EAP_TYPE_FULL,
    EAP_TYPE_SIMPLIFIED,
} from '#utils/constants';
import {
    type GoApiBody,
    useLazyRequest,
} from '#utils/restRequest';
import { type ResponseObjectError } from '#utils/restRequest/error';

import { type EapListItem } from '../utils';

import i18n from './i18n.json';

type EapStatusBody = GoApiBody<'/api/v2/eap-registration/{id}/status/', 'POST'>;
type EapStatus = components['schemas']['EapEapStatusEnumKey'];

const validStatusTransition: Record<EapStatus, EapStatus[]> = {
    [EAP_STATUS_UNDER_DEVELOPMENT]: [EAP_STATUS_UNDER_REVIEW],
    [EAP_STATUS_UNDER_REVIEW]: [
        EAP_STATUS_NS_ADDRESSING_COMMENTS,
        EAP_STATUS_TECHNICALLY_VALIDATED,
    ],
    [EAP_STATUS_NS_ADDRESSING_COMMENTS]: [
        EAP_STATUS_UNDER_REVIEW,
    ],
    [EAP_STATUS_TECHNICALLY_VALIDATED]: [
        EAP_STATUS_NS_ADDRESSING_COMMENTS,
        EAP_STATUS_APPROVED,
    ],
    [EAP_STATUS_APPROVED]: [EAP_STATUS_PROJECT_AGREEMENT_SIGNED],
    [EAP_STATUS_PROJECT_AGREEMENT_SIGNED]: [],
};

interface Props {
    eapId: number;
    status: EapStatus;
    onStatusUpdate?: () => void;
    hasValidatedBudgetFile?: boolean;
    details: EapListItem;
}

function EapStatus(props: Props) {
    const {
        eapId,
        status,
        onStatusUpdate,
        hasValidatedBudgetFile,
        details,
    } = props;

    let latestId: number | undefined;
    if (details.eap_type === EAP_TYPE_SIMPLIFIED) {
        latestId = details.latest_simplified_eap ?? undefined;
    } else if (details.eap_type === EAP_TYPE_FULL) {
        latestId = details.latest_full_eap ?? undefined;
    }

    const latestSimplifiedEap = details.eap_type === EAP_TYPE_SIMPLIFIED
        ? details.simplified_eap_details.find(({ id }) => latestId === id)
        : undefined;

    const latestFullEap = details.eap_type === EAP_TYPE_FULL
        ? details.full_eap_details.find(({ id }) => latestId === id)
        : undefined;

    const alert = useAlert();

    const { eap_eap_status: eapStatusOptions } = useGlobalEnums();
    const [newStatus, setNewStatus] = useState<EapStatus | undefined>();
    const [checklistFile, setChecklistFile] = useState<File | undefined>();
    const [finalChecklistFile, setFinalChecklistFile] = useState<File | undefined>();
    const [responseFormErrors, setResponseFormErrors] = useState<ResponseObjectError>();

    const strings = useTranslation(i18n);

    const statusLabelMapping = listToMap(
        eapStatusOptions,
        ({ key }) => key,
        ({ value }) => value,
    );

    const { trigger: triggerStatusUpdate } = useLazyRequest({
        method: 'POST',
        url: '/api/v2/eap-registration/{id}/status/',
        pathVariables: {
            id: eapId,
        },
        body: (fields: EapStatusBody) => fields,
        onSuccess: () => {
            setNewStatus(undefined);
            setChecklistFile(undefined);
            setFinalChecklistFile(undefined);
            if (onStatusUpdate) {
                onStatusUpdate();
            }

            alert.show(
                strings.statusUpdateSuccessAlert,
                { variant: 'success' },
            );
        },
        formData: true,
        onFailure: (error) => {
            const {
                value: { formErrors, messageForNotification },
            } = error;

            if (isDefined(formErrors)) {
                setResponseFormErrors(formErrors);
            }

            alert.show(
                strings.statusUpdateFailedAlert,
                {
                    variant: 'danger',
                    description: messageForNotification,
                },
            );
        },
    });

    // FIXME: fix typings in the server
    const requestBody = {
        status: newStatus,
        review_checklist_file: checklistFile,
        final_review_checklist_file: finalChecklistFile,
    } as EapStatusBody;

    const handleStatusUpdateCancel = useCallback(
        () => {
            setNewStatus(undefined);
            setChecklistFile(undefined);
            setFinalChecklistFile(undefined);
        },
        [setNewStatus, setChecklistFile, setFinalChecklistFile],
    );

    const isSimplifiedEapLocked = status === EAP_STATUS_NS_ADDRESSING_COMMENTS
        && latestSimplifiedEap?.is_locked;
    const isFullEapLocked = status === EAP_STATUS_NS_ADDRESSING_COMMENTS
        && latestFullEap?.is_locked;

    const confirmDisabled = (
        (newStatus === EAP_STATUS_NS_ADDRESSING_COMMENTS && isNotDefined(checklistFile))
            || (newStatus === EAP_STATUS_TECHNICALLY_VALIDATED
                && isNotDefined(finalChecklistFile))
            || (newStatus === EAP_STATUS_APPROVED && !hasValidatedBudgetFile)
        || isDefined(responseFormErrors)
        || isSimplifiedEapLocked || isFullEapLocked
    );

    return (
        <>
            <Menu
                label={statusLabelMapping?.[status] ?? '--'}
                variant="tertiary"
            >
                {eapStatusOptions?.map((option) => (
                    <MenuItem
                        key={option.key}
                        name={option.key}
                        disabled={!validStatusTransition[status].includes(option.key)
                            || isNotDefined(latestId)}
                        onClick={setNewStatus}
                    >
                        {option.value}
                    </MenuItem>
                ))}
            </Menu>
            {isDefined(newStatus) && (
                <Dialog
                    heading={strings.updateStatusHeading}
                    onClose={handleStatusUpdateCancel}
                    footerActions={(
                        <>
                            {!isSimplifiedEapLocked
                                && details.eap_type === EAP_TYPE_SIMPLIFIED
                                && isDefined(responseFormErrors)
                                && (
                                    <Link
                                        to="simplifiedEapForm"
                                        urlParams={{ eapId }}
                                        urlSearch={isDefined(latestSimplifiedEap?.version)
                                            ? `version=${latestSimplifiedEap.version}`
                                            : undefined}
                                        state={{ error: responseFormErrors }}
                                        variant="secondary"
                                    >
                                        {strings.editSimplifiedEapFormLinkLabel}
                                    </Link>
                                )}
                            {!isFullEapLocked
                                && details.eap_type === EAP_TYPE_FULL
                                && isDefined(responseFormErrors)
                                && (
                                    <Link
                                        to="fullEapForm"
                                        urlParams={{ eapId }}
                                        urlSearch={isDefined(latestFullEap?.version)
                                            ? `version=${latestFullEap.version}`
                                            : undefined}
                                        state={{ error: responseFormErrors }}
                                        variant="secondary"
                                    >
                                        {strings.editFullEapFormLinkLabel}
                                    </Link>
                                )}
                            <Button
                                name={requestBody}
                                onClick={triggerStatusUpdate}
                                disabled={confirmDisabled}
                                variant="primary"
                            >
                                {strings.confirmStatusButtonLabel}
                            </Button>
                        </>
                    )}
                >
                    <Description>
                        {strings.updateStatusDescription}
                    </Description>
                    <ListView
                        spacing="sm"
                        layoutOptions={{ alignItems: 'center' }}
                    >
                        <Text variant="strong">
                            {statusLabelMapping?.[status]}
                        </Text>
                        <ArrowRightFillIcon />
                        <Text variant="strong">
                            {statusLabelMapping?.[newStatus]}
                        </Text>
                    </ListView>
                    {newStatus === EAP_STATUS_NS_ADDRESSING_COMMENTS && (
                        <ListView
                            layout="block"
                            spacing="sm"
                        >
                            <Description variant="light">
                                {strings.reviewChecklistDescription}
                            </Description>
                            <ListView
                                spacing="sm"
                                layoutOptions={{ wrap: true }}
                            >
                                <FileInputButton
                                    name="review_checklist_file"
                                    onChange={setChecklistFile}
                                    before={<UploadLineIcon />}
                                    accept=".pdf, .docx, .pptx, .xlsx, .xlsm"
                                >
                                    {strings.reviewChecklistInputLabel}
                                </FileInputButton>
                                {isDefined(checklistFile) && (
                                    <Text>
                                        {checklistFile.name}
                                    </Text>
                                )}
                            </ListView>
                        </ListView>
                    )}
                    {newStatus === EAP_STATUS_TECHNICALLY_VALIDATED && (
                        <ListView
                            layout="block"
                            spacing="sm"
                        >
                            <Description variant="light">
                                {strings.finalReviewChecklistDescription}
                            </Description>
                            <ListView
                                spacing="sm"
                                layoutOptions={{ wrap: true }}
                            >
                                <FileInputButton
                                    name="final_review_checklist_file"
                                    onChange={setFinalChecklistFile}
                                    before={<UploadLineIcon />}
                                    accept=".pdf, .docx, .pptx, .xlsx, .xlsm"
                                >
                                    {strings.finalReviewChecklistInputLabel}
                                </FileInputButton>
                                {isDefined(finalChecklistFile) && (
                                    <Text>
                                        {finalChecklistFile.name}
                                    </Text>
                                )}
                            </ListView>
                        </ListView>
                    )}
                    {(isSimplifiedEapLocked || isFullEapLocked) && (
                        <Alert
                            name={undefined}
                            status="warning"
                            heading={strings.reviseFormErrorMessage}
                            withoutCloseButton
                        />
                    )}
                    {!(isSimplifiedEapLocked || isFullEapLocked)
                        && isDefined(responseFormErrors)
                        && (
                            <Alert
                                name={undefined}
                                status="warning"
                                heading={strings.submitFormErrorMessage}
                                withoutCloseButton
                            />
                        )}
                    {newStatus === EAP_STATUS_APPROVED && !hasValidatedBudgetFile && (
                        <Alert
                            name={undefined}
                            status="negative"
                            heading={strings.noBudgetAlertTitle}
                            withoutCloseButton
                        />
                    )}
                </Dialog>
            )}
        </>
    );
}

export default EapStatus;
