import {
    useCallback,
    useState,
} from 'react';
import {
    DocumentPdfLineIcon,
    DownloadTwoLineIcon,
    RefreshLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Dialog,
    TableActions,
    useDialogState,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import EapExportModal from '#components/domain/EapExportModal';
import Link from '#components/next/Link';
import MenuItem from '#components/next/MenuItem';
import { environment } from '#config';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import {
    EAP_STATUS_APPROVED,
    EAP_STATUS_NS_ADDRESSING_COMMENTS,
    EAP_STATUS_TECHNICALLY_VALIDATED,
    EAP_STATUS_UNDER_DEVELOPMENT,
    EAP_TYPE_FULL,
    EAP_TYPE_SIMPLIFIED,
} from '#utils/constants';
import { useLazyRequest } from '#utils/restRequest';

import { type EapExpandedListItem } from '../utils';
import BudgetFileInput from './BudgetFileInput';

import i18n from './i18n.json';

interface ExportOptions {
    diff: boolean;
    summary: boolean;
}

interface Props {
    expandedListItem: EapExpandedListItem;
    onUpdate?: () => void;
}

function EapTableActions(props: Props) {
    const {
        expandedListItem,
        onUpdate,
    } = props;

    const {
        type,
        eap,
        details,
    } = expandedListItem;

    const [exportOptions, setExportOptions] = useState<ExportOptions | undefined>();
    const additionalFilesDialog = useDialogState();

    const alert = useAlert();
    const { navigate } = useRouting();

    const strings = useTranslation(i18n);

    let latestId: number | undefined;
    if (eap.eap_type === EAP_TYPE_SIMPLIFIED) {
        latestId = eap.latest_simplified_eap ?? undefined;
    } else if (eap.eap_type === EAP_TYPE_FULL) {
        latestId = eap.latest_full_eap ?? undefined;
    }

    const {
        trigger: reviseSEAP,
        pending: reviseSEAPPending,
    } = useLazyRequest({
        method: 'POST',
        url: '/api/v2/simplified-eap/{id}/revise/',
        pathVariables: isDefined(latestId) ? { id: latestId } : undefined,
        body: () => ({} as never),
        onSuccess: () => {
            alert.show(
                strings.simplifiedReviseSuccessAlert,
                { variant: 'success' },
            );
            navigate(
                'simplifiedEapForm',
                { params: { eapId: eap.id } },
            );
        },
        onFailure: ({
            value: { messageForNotification },
        }) => {
            alert.show(
                strings.simplifiedReviseFailedAlert,
                {
                    description: messageForNotification,
                    variant: 'danger',
                },
            );
        },
    });

    const {
        trigger: reviseFullEAP,
        pending: reviseFullEAPPending,
    } = useLazyRequest({
        method: 'POST',
        url: '/api/v2/full-eap/{id}/revise/',
        pathVariables: isDefined(latestId) ? { id: latestId } : undefined,
        body: () => ({} as never),
        onSuccess: () => {
            alert.show(
                strings.fullReviseSuccessAlert,
                { variant: 'success' },
            );
            navigate(
                'fullEapForm',
                { params: { eapId: eap.id } },
            );
        },
        onFailure: ({
            value: { messageForNotification },
        }) => {
            alert.show(
                strings.fullReviseFailedAlert,
                {
                    description: messageForNotification,
                    variant: 'danger',
                },
            );
        },
    });

    const handleReviseConfirm = useCallback(
        () => {
            if (eap.eap_type === EAP_TYPE_SIMPLIFIED) {
                reviseSEAP(null);
            }

            if (eap.eap_type === EAP_TYPE_FULL) {
                reviseFullEAP(null);
            }
        },
        [eap, reviseSEAP, reviseFullEAP],
    );

    let latestVersion: number | undefined;
    if (eap.eap_type === EAP_TYPE_SIMPLIFIED) {
        latestVersion = eap.simplified_eap_details.find(({ id }) => latestId === id)?.version;
    } else if (eap.eap_type === EAP_TYPE_FULL) {
        latestVersion = eap.full_eap_details.find(({ id }) => latestId === id)?.version;
    }

    const isCreated = isDefined(latestId);
    const isLocked = isDefined(details) && !!details.data.is_locked;

    let isLatestVersion = false;
    if (eap.eap_type === EAP_TYPE_SIMPLIFIED) {
        isLatestVersion = eap.latest_simplified_eap === details?.data.id;
    } else if (eap.eap_type === EAP_TYPE_FULL) {
        isLatestVersion = eap.latest_full_eap === details?.data.id;
    }

    const isInEditableStatus = eap.status === EAP_STATUS_UNDER_DEVELOPMENT
        || eap.status === EAP_STATUS_NS_ADDRESSING_COMMENTS;
    const isEditable = (!isCreated || isLatestVersion) && !isLocked && isInEditableStatus;

    const isRevised = isLatestVersion
        && isLocked
        && eap.status === EAP_STATUS_NS_ADDRESSING_COMMENTS;

    const isDevelopmentEnvironment = environment === 'development';
    const version = details?.data.version;
    const exportRoute = eap.eap_type === EAP_TYPE_FULL ? 'eapFullExport' : 'eapSimplifiedExport';
    const showStartLinks = type === 'registration'
        && isNotDefined(eap.eap_type)
        && isNotDefined(details);
    const fullEapFiles = details?.eapType === EAP_TYPE_FULL ? details.data : undefined;
    const hasAdditionalFiles = isDefined(fullEapFiles?.theory_of_change_table_file_details)
        || isDefined(fullEapFiles?.forecast_table_file_details);

    const handleExportModalClose = useCallback(
        () => {
            setExportOptions(undefined);
        },
        [setExportOptions],
    );

    return (
        <>
            <TableActions
                actions={(
                    <>
                        {showStartLinks && (
                            <>
                                <Link
                                    to="simplifiedEapForm"
                                    urlParams={{ eapId: eap.id }}
                                    variant="secondary"
                                >
                                    {strings.startSimplifiedEapLinkLabel}
                                </Link>
                                <Link
                                    to="fullEapForm"
                                    urlParams={{ eapId: eap.id }}
                                    variant="secondary"
                                >
                                    {strings.startFullEapLinkLabel}
                                </Link>
                            </>
                        )}
                        {type === 'development' && eap.eap_type === EAP_TYPE_SIMPLIFIED && (
                            isEditable ? (
                                <Link
                                    to="simplifiedEapForm"
                                    urlParams={{ eapId: eap.id }}
                                    variant="secondary"
                                >
                                    {strings.editSimplifiedEapLinkLabel}
                                </Link>
                            ) : (
                                <Link
                                    to="simplifiedEapForm"
                                    urlParams={{ eapId: eap.id }}
                                    urlSearch={`version=${version}`}
                                    state={{ mode: 'view' }}
                                    variant="secondary"
                                >
                                    {strings.viewSimplifiedEapLinkLabel}
                                </Link>
                            )
                        )}
                        {type === 'development' && eap.eap_type === EAP_TYPE_FULL && (
                            isEditable ? (
                                <Link
                                    to="fullEapForm"
                                    urlParams={{ eapId: eap.id }}
                                    variant="secondary"
                                >
                                    {strings.editFullEapLinkLabel}
                                </Link>
                            ) : (
                                <Link
                                    to="fullEapForm"
                                    urlParams={{ eapId: eap.id }}
                                    urlSearch={`version=${version}`}
                                    variant="secondary"
                                >
                                    {strings.viewFullEapLinkLabel}
                                </Link>
                            )
                        )}
                        {type === 'validated' && eap.status === EAP_STATUS_TECHNICALLY_VALIDATED && (
                            <BudgetFileInput
                                eapId={eap.id}
                                hasBudgetFile={isDefined(eap.validated_budget_file)}
                                onBudgetFileUpload={onUpdate}
                            />
                        )}
                    </>
                )}
            >
                {type === 'development' && hasAdditionalFiles && (
                    <MenuItem
                        name={undefined}
                        onClick={additionalFilesDialog.open}
                        before={<DownloadTwoLineIcon />}
                    >
                        {strings.additionalFilesButtonLabel}
                    </MenuItem>
                )}
                {type === 'development' && isDefined(version) && version > 1 && (
                    <MenuItem
                        name={{ diff: true, summary: false }}
                        onClick={setExportOptions}
                        before={<DownloadTwoLineIcon />}
                    >
                        {resolveToString(
                            strings.exportWithChangesButtonLabel,
                            { version },
                        )}
                    </MenuItem>
                )}
                {type === 'development'
                    && isDefined(version)
                    && version > 1
                    && isDevelopmentEnvironment
                    && isDefined(eap.eap_type)
                    && (
                        <MenuItem
                            to={exportRoute}
                            urlParams={{ eapId: eap.id }}
                            urlSearch={`version=${version}&diff=true`}
                            before={<DocumentPdfLineIcon />}
                        >
                            {resolveToString(
                                strings.previewExportWithChangesButtonLabel,
                                { version },
                            )}
                        </MenuItem>
                    )}
                {type === 'development' && isDefined(details?.data.review_checklist_file) && (
                    <MenuItem
                        href={details.data.review_checklist_file}
                        before={<DownloadTwoLineIcon />}
                    >
                        {resolveToString(
                            strings.downloadReviewChecklistLinkLabel,
                            { version },
                        )}
                    </MenuItem>
                )}
                {type === 'development'
                    && isDefined(details?.data.updated_checklist_file_details?.file)
                    && isDefined(version)
                    && (
                        <MenuItem
                            href={details.data.updated_checklist_file_details.file}
                            before={<DownloadTwoLineIcon />}
                        >
                            {resolveToString(
                                strings.downloadUpdatedChecklistLinkLabel,
                                { version: version - 1 },
                            )}
                        </MenuItem>
                    )}
                {type === 'development' && isDefined(details?.data.budget_file_details) && (
                    <MenuItem
                        href={details.data.budget_file_details.file}
                        before={<DownloadTwoLineIcon />}
                    >
                        {resolveToString(
                            strings.downloadBudgetFileLabel,
                            { version },
                        )}
                    </MenuItem>
                )}
                {type === 'development' && isRevised && (
                    <MenuItem
                        name={undefined}
                        onConfirm={handleReviseConfirm}
                        confirmHeading={strings.reviseEapLabel}
                        confirmMessage={strings.reviseEapMessage}
                        disabled={reviseFullEAPPending || reviseSEAPPending}
                        before={<RefreshLineIcon />}
                    >
                        {strings.reviseEapLabel}
                    </MenuItem>
                )}
                {type === 'validated' && isDefined(eap.validated_budget_file) && (
                    <MenuItem
                        href={eap.validated_budget_file}
                        before={<DownloadTwoLineIcon />}
                    >
                        {strings.downloadValidatedBudgetLinkLabel}
                    </MenuItem>
                )}
                {type === 'validated' && isDefined(eap.final_review_checklist_file) && (
                    <MenuItem
                        href={eap.final_review_checklist_file}
                        before={<DownloadTwoLineIcon />}
                    >
                        {strings.downloadFinalReviewChecklistLinkLabel}
                    </MenuItem>
                )}
                {type === 'approved' && eap.status >= EAP_STATUS_APPROVED && (
                    <MenuItem
                        name={{ diff: false, summary: false }}
                        onClick={setExportOptions}
                        before={<DownloadTwoLineIcon />}
                    >
                        {strings.exportButtonLabel}
                    </MenuItem>
                )}
                {type === 'approved'
                    && eap.status >= EAP_STATUS_APPROVED
                    && isDevelopmentEnvironment
                    && isCreated
                    && isDefined(eap.eap_type)
                    && (
                        <MenuItem
                            to={exportRoute}
                            urlParams={{ eapId: eap.id }}
                            urlSearch={isDefined(version) ? `version=${version}` : undefined}
                            before={<DocumentPdfLineIcon />}
                        >
                            {strings.previewExportLinkLabel}
                        </MenuItem>
                    )}
                {type === 'approved'
                    && eap.status >= EAP_STATUS_APPROVED
                    && isDevelopmentEnvironment
                    && isCreated
                    && eap.eap_type === EAP_TYPE_FULL
                    && (
                        <MenuItem
                            to="eapSummaryExport"
                            urlParams={{ eapId: eap.id }}
                            urlSearch={isDefined(latestVersion) ? `version=${latestVersion}` : undefined}
                            before={<DocumentPdfLineIcon />}
                        >
                            {strings.previewSummaryExportLinkLabel}
                        </MenuItem>
                    )}
                {type === 'approved'
                    && eap.status >= EAP_STATUS_APPROVED
                    && eap.eap_type === EAP_TYPE_FULL
                    && (
                        <MenuItem
                            name={{ diff: false, summary: true }}
                            onClick={setExportOptions}
                            before={<DownloadTwoLineIcon />}
                        >
                            {strings.exportSummaryButtonLabel}
                        </MenuItem>
                    )}
            </TableActions>
            {isDefined(exportOptions) && isDefined(eap.eap_type) && (
                <EapExportModal
                    eapId={eap.id}
                    eapType={eap.eap_type}
                    onClose={handleExportModalClose}
                    version={type === 'approved' ? latestVersion : version}
                    diff={exportOptions.diff}
                    summary={exportOptions.summary}
                />
            )}
            {additionalFilesDialog.isOpen && isDefined(fullEapFiles) && (
                <Dialog
                    heading={strings.additionalFilesButtonLabel}
                    onClose={additionalFilesDialog.close}
                >
                    {isDefined(fullEapFiles.theory_of_change_table_file_details) && (
                        <Link
                            href={fullEapFiles.theory_of_change_table_file_details.file}
                            external
                            before={<DownloadTwoLineIcon />}
                        >
                            {strings.theoryOfChangeTableLinkLabel}
                        </Link>
                    )}
                    {isDefined(fullEapFiles.forecast_table_file_details) && (
                        <Link
                            href={fullEapFiles.forecast_table_file_details.file}
                            external
                            before={<DownloadTwoLineIcon />}
                        >
                            {strings.forecastTableLinkLabel}
                        </Link>
                    )}
                </Dialog>
            )}
        </>
    );
}

export default EapTableActions;
