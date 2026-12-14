import {
    useCallback,
    useRef,
    useState,
} from 'react';
import { useParams } from 'react-router-dom';
import { DownloadTwoLineIcon } from '@ifrc-go/icons';
import {
    Button,
    Message,
    Tab,
    TabList,
    TabPanel,
    Tabs,
} from '@ifrc-go/ui';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import { injectClientId } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';
import {
    removeNull,
    useForm,
} from '@togglecorp/toggle-form';

import { type DistrictItem } from '#components/domain/DistrictSearchMultiSelectInput';
import DrefExportModal from '#components/domain/DrefExportModal';
import LanguageMismatchMessage from '#components/domain/LanguageMismatchMessage';
import Link from '#components/Link';
import NonFieldError from '#components/NonFieldError';
import Page from '#components/Page';
import ViewOnlyModeBanner from '#components/ViewOnlyModeBanner';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import useAlert from '#hooks/useAlert';
import {
    DREF_STATUS_APPROVED,
    DREF_STATUS_DRAFT,
    DREF_STATUS_FINALIZED,
    DREF_TYPE_IMMINENT,
} from '#utils/constants';
import { sanitizeGlideCodes } from '#utils/domain/dref';
import {
    type GoApiResponse,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import {
    matchArray,
    NUM,
    transformObjectError,
} from '#utils/restRequest/error';

import Actions from './Actions';
import { checkTabErrors } from './common';
import EventDetail from './EventDetail';
import ObsoletePayloadModal from './ObsoletePayloadModal';
import Operation from './Operation';
import Overview from './Overview';
import finalReportSchema, { type FinalReportRequestBody } from './schema';
import Submission from './Submission';

import i18n from './i18n.json';
import styles from './styles.module.css';

type GetFinalReportResponse = GoApiResponse<'/api/v2/dref-final-report/{id}/'>;

type TabKeys = 'overview' | 'eventDetail' | 'actions' | 'operation' | 'submission';

function getNextStep(current: TabKeys, direction: 1 | -1) {
    if (direction === 1) {
        const mapping: { [key in TabKeys]?: TabKeys } = {
            overview: 'eventDetail',
            eventDetail: 'actions',
            actions: 'operation',
            operation: 'submission',
        };
        return mapping[current];
    }
    if (direction === -1) {
        const mapping: { [key in TabKeys]?: TabKeys } = {
            submission: 'operation',
            operation: 'actions',
            actions: 'eventDetail',
            eventDetail: 'overview',
        };
        return mapping[current];
    }
    return undefined;
}
// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { finalReportId } = useParams<{ finalReportId: string }>();

    const alert = useAlert();
    const strings = useTranslation(i18n);

    const formContentRef = useRef<HTMLDivElement>(null);

    const [activeTab, setActiveTab] = useState<TabKeys>('overview');
    const [isPreviousImminent, setIsPreviousImminent] = useState(false);
    const [fileIdToUrlMap, setFileIdToUrlMap] = useState<Record<number, string>>({});
    const [districtOptions, setDistrictOptions] = useState<
        DistrictItem[] | undefined | null
    >([]);
    const [
        showObsoletePayloadModal,
        setShowObsoletePayloadModal,
    ] = useState(false);
    const currentLanguage = useCurrentLanguage();
    const [showExportModal, {
        setTrue: setShowExportModalTrue,
        setFalse: setShowExportModalFalse,
    }] = useBooleanState(false);
    const lastModifiedAtRef = useRef<string | undefined>(undefined);

    const {
        value,
        error: formError,
        setFieldValue,
        validate,
        setError,
        setValue,
    } = useForm(
        finalReportSchema,
        {
            value: {
                planned_interventions: [],
                national_society_actions: [],
                needs_identified: [],
                images_file: [],
                has_national_society_conducted: false,
            },
        },
    );

    const handleFinalReportLoad = useCallback(
        (response: GetFinalReportResponse) => {
            lastModifiedAtRef.current = response?.modified_at;

            setFileIdToUrlMap((prevMap) => {
                const newMap = {
                    ...prevMap,
                };
                if (
                    response.assessment_report_details
                    && response.assessment_report_details.id
                    && response.assessment_report_details.file
                ) {
                    newMap[
                        response.assessment_report_details.id
                    ] = response.assessment_report_details.file;
                }
                if (
                    response.event_map_file
                    && response.event_map_file.id
                    && response.event_map_file.file
                ) {
                    newMap[response.event_map_file.id] = response.event_map_file.file;
                }
                if (
                    response.cover_image_file
                    && response.cover_image_file.id
                    && response.cover_image_file.file
                ) {
                    newMap[response.cover_image_file.id] = response.cover_image_file.file;
                }

                if (
                    response.financial_report_details
                    && response.financial_report_details.id
                    && response.financial_report_details.file
                ) {
                    // eslint-disable-next-line max-len
                    newMap[response.financial_report_details.id] = response.financial_report_details.file;
                }
                if ((response.images_file?.length ?? 0) > 0) {
                    response.images_file?.forEach((img) => {
                        if (isDefined(img.file) && isDefined(img.id)) {
                            newMap[img.id] = img.file;
                        }
                    });
                }
                return newMap;
            });
        },
        [],
    );

    const {
        pending: fetchingFinalReport,
        response: finalReportResponse,
        error: finalReportResponseError,
    } = useRequest({
        skip: isFalsyString(finalReportId),
        url: '/api/v2/dref-final-report/{id}/',
        pathVariables: isDefined(finalReportId) ? {
            id: finalReportId,
        } : undefined,
        onSuccess: (response) => {
            handleFinalReportLoad(response);
            setIsPreviousImminent(response.type_of_dref === DREF_TYPE_IMMINENT);

            const {
                planned_interventions,
                needs_identified,
                national_society_actions,
                risk_security,
                event_map_file,
                cover_image_file,
                images_file,
                photos_file,
                source_information,
                ...otherValues
            } = removeNull(response);

            setValue({
                ...otherValues,
                planned_interventions: planned_interventions?.map(
                    (intervention) => ({
                        ...injectClientId(intervention),
                        indicators: intervention.indicators?.map(injectClientId),
                    }),
                ),
                needs_identified: needs_identified?.map(injectClientId),
                national_society_actions: national_society_actions?.map(injectClientId),
                risk_security: risk_security?.map(injectClientId),
                // FIXME: We might need to remove photos_file
                photos_file: photos_file?.map(injectClientId),
                event_map_file: isDefined(event_map_file)
                    ? injectClientId(event_map_file)
                    : undefined,
                cover_image_file: isDefined(cover_image_file)
                    ? injectClientId(cover_image_file)
                    : undefined,
                images_file: images_file?.map(injectClientId),
                source_information: source_information?.map(injectClientId),
            });

            setDistrictOptions(response.district_details);
        },
    });

    const drefId = finalReportResponse?.dref;

    const { response: drefResponse } = useRequest({
        skip: isNotDefined(drefId),
        url: '/api/v2/dref/{id}/',
        pathVariables: isDefined(drefId) ? {
            id: String(drefId),
        } : undefined,
    });

    const sourceOpsUpdateId = drefResponse?.operational_update_details
        ?.filter((opsUpdate) => opsUpdate.status === DREF_STATUS_APPROVED)
        .sort((a, b) => (
            (b.operational_update_number ?? 0) - (a.operational_update_number ?? 0)
        ))[0]?.id;

    const { response: sourceOpsUpdateResponse } = useRequest({
        skip: isNotDefined(sourceOpsUpdateId),
        url: '/api/v2/dref-op-update/{id}/',
        pathVariables: isDefined(sourceOpsUpdateId) ? {
            id: String(sourceOpsUpdateId),
        } : undefined,
    });

    const sourcePlannedInterventionIds = (
        isDefined(sourceOpsUpdateId) ? sourceOpsUpdateResponse : drefResponse
    )?.planned_interventions?.map((intervention) => intervention.id).filter(isDefined);

    const {
        pending: updateFinalReportPending,
        trigger: updateFinalReport,
    } = useLazyRequest({
        url: '/api/v2/dref-final-report/{id}/',
        method: 'PATCH',
        pathVariables: isDefined(finalReportId) ? { id: finalReportId } : undefined,
        body: (formFields: FinalReportRequestBody) => formFields,
        useCurrentLanguageForMutation: true,
        onSuccess: (response) => {
            alert.show(
                strings.formSaveRequestSuccessMessage,
                { variant: 'success' },
            );
            handleFinalReportLoad(response);
        },
        onFailure: ({
            value: { formErrors, messageForNotification },
            debugMessage,
        }) => {
            setError(transformObjectError(
                formErrors,
                (locations) => {
                    let match = matchArray(locations, ['images_file', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.images_file?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['needs_identified', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.needs_identified?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['risk_security', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.risk_security?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['planned_interventions', NUM, 'indicators', NUM]);
                    if (isDefined(match)) {
                        const [planned_intervention_index, index] = match;
                        // eslint-disable-next-line max-len
                        return value?.planned_interventions?.[planned_intervention_index!]?.indicators?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['planned_interventions', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.planned_interventions?.[index!]?.client_id;
                    }
                    return undefined;
                },
            ));

            const modifiedAtError = formErrors.modified_at;
            if (
                (typeof modifiedAtError === 'string' && modifiedAtError === 'OBSOLETE_PAYLOAD')
                || (Array.isArray(modifiedAtError) && modifiedAtError.includes('OBSOLETE_PAYLOAD'))
            ) {
                setShowObsoletePayloadModal(true);
            }

            alert.show(
                strings.formSaveRequestFailureMessage,
                {
                    variant: 'danger',
                    description: messageForNotification,
                    debugMessage,
                },
            );
        },
    });

    const handleFormSubmit = useCallback(
        (modifiedAt?: string) => {
            formContentRef.current?.scrollIntoView();

            // FIXME: use createSubmitHandler
            const result = validate();
            if (result.errored) {
                setError(result.error);
                return;
            }

            updateFinalReport({
                ...result.value,
                modified_at: modifiedAt ?? lastModifiedAtRef.current,
                glide_codes: sanitizeGlideCodes(result.value.glide_codes),
            } as FinalReportRequestBody);
        },
        [validate, setError, updateFinalReport],
    );

    const handleObsoletePayloadOverwriteButtonClick = useCallback(
        (newModifiedAt: string | undefined) => {
            setShowObsoletePayloadModal(false);
            // FIXME: Why not just set lastModifiedAtRef.current,
            handleFormSubmit(newModifiedAt);
        },
        [handleFormSubmit],
    );

    const handleTabChange = useCallback((newTab: TabKeys) => {
        formContentRef.current?.scrollIntoView();
        setActiveTab(newTab);
    }, []);

    const nextStep = getNextStep(activeTab, 1);
    const prevStep = getNextStep(activeTab, -1);
    const saveFinalReportPending = updateFinalReportPending;
    const disabled = fetchingFinalReport || saveFinalReportPending;

    const languageMismatch = isDefined(finalReportId)
        && isDefined(finalReportResponse)
        && currentLanguage !== finalReportResponse?.translation_module_original_language;

    const readOnly = languageMismatch
        && (finalReportResponse?.status === DREF_STATUS_FINALIZED
            || finalReportResponse?.status === DREF_STATUS_DRAFT);

    const shouldHideForm = fetchingFinalReport
        || isDefined(finalReportResponseError);

    return (
        <Tabs
            value={activeTab}
            // NOTE: not using handleTabChange here
            onChange={setActiveTab}
            styleVariant="step"
        >
            <Page
                elementRef={formContentRef}
                className={styles.drefFinalReportForm}
                title={strings.formPageTitle}
                heading={strings.formPageHeading}
                description={(
                    <Link
                        href="https://forms.office.com/e/wFQsu0V7Zb"
                        styleVariant="action"
                        external
                        withLinkIcon
                        withUnderline
                    >
                        {strings.drefFeedbackForm}
                    </Link>
                )}
                actions={(
                    <>
                        {isTruthyString(finalReportId) && (
                            <Button
                                name={undefined}
                                onClick={setShowExportModalTrue}
                                before={<DownloadTwoLineIcon />}
                            >
                                {strings.formExportLabel}
                            </Button>
                        )}
                        <Button
                            name={undefined}
                            onClick={handleFormSubmit}
                            disabled={disabled}
                        >
                            {strings.formSaveButtonLabel}
                        </Button>
                    </>
                )}
                info={!shouldHideForm && (
                    <TabList className={styles.tabList}>
                        <Tab
                            name="overview"
                            step={1}
                            errored={checkTabErrors(formError, 'overview')}
                        >
                            {strings.formTabOverviewLabel}
                        </Tab>
                        <Tab
                            name="eventDetail"
                            step={2}
                            errored={checkTabErrors(formError, 'eventDetail')}
                        >
                            {strings.formTabEventDetailLabel}
                        </Tab>
                        <Tab
                            name="actions"
                            step={3}
                            errored={checkTabErrors(formError, 'actions')}
                        >
                            {strings.formTabActionsLabel}
                        </Tab>
                        <Tab
                            name="operation"
                            step={4}
                            errored={checkTabErrors(formError, 'operation')}
                        >
                            {strings.formTabOperationLabel}
                        </Tab>
                        <Tab
                            name="submission"
                            step={5}
                            errored={checkTabErrors(formError, 'submission')}
                        >
                            {strings.formTabSubmissionLabel}
                        </Tab>
                    </TabList>
                )}
                withBackgroundColorInMainSection
                mainSectionClassName={styles.content}
                beforeHeaderContent={!fetchingFinalReport && readOnly && (
                    <ViewOnlyModeBanner />
                )}
            >
                {fetchingFinalReport && (
                    <Message
                        pending
                        title={strings.formLoadingMessage}
                    />
                )}
                {!fetchingFinalReport && languageMismatch && (
                    <LanguageMismatchMessage
                        title={strings.formNotAvailableInSelectedLanguageMessage}
                        originalLanguage={finalReportResponse.translation_module_original_language}
                        selectedLanguage={currentLanguage}
                    />
                )}
                {!fetchingFinalReport && isDefined(finalReportResponseError) && (
                    <Message
                        variant="error"
                        title={strings.formLoadErrorTitle}
                        description={finalReportResponseError.value.messageForNotification}
                        actions={strings.formLoadErrorHelpText}
                    />
                )}
                {!shouldHideForm && (
                    <>
                        <NonFieldError
                            error={formError}
                            withFallbackError
                        />
                        <TabPanel name="overview">
                            <Overview
                                value={value}
                                setFieldValue={setFieldValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                isPreviousImminent={isPreviousImminent}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                                districtOptions={districtOptions}
                                setDistrictOptions={setDistrictOptions}
                                drefId={drefId}
                            />
                        </TabPanel>
                        <TabPanel name="eventDetail">
                            <EventDetail
                                value={value}
                                setFieldValue={setFieldValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="actions">
                            <Actions
                                value={value}
                                setFieldValue={setFieldValue}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="operation">
                            <Operation
                                value={value}
                                sourcePlannedInterventionIds={
                                    sourcePlannedInterventionIds
                                }
                                setFieldValue={setFieldValue}
                                setValue={setValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="submission">
                            <Submission
                                value={value}
                                setFieldValue={setFieldValue}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <div className={styles.actions}>
                            <div className={styles.pageActions}>
                                <Button
                                    name={prevStep ?? activeTab}
                                    onClick={handleTabChange}
                                    disabled={isNotDefined(prevStep)}
                                >
                                    {strings.formBackButtonLabel}
                                </Button>
                                {isDefined(nextStep) ? (
                                    <Button
                                        name={nextStep ?? activeTab}
                                        onClick={handleTabChange}
                                    >
                                        {strings.formContinueButtonLabel}
                                    </Button>
                                ) : (
                                    <Button
                                        name={undefined}
                                        onClick={handleFormSubmit}
                                        disabled={disabled || readOnly}
                                    >
                                        {strings.formSaveButtonLabel}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </>
                )}
                {isTruthyString(finalReportId) && showObsoletePayloadModal && (
                    <ObsoletePayloadModal
                        finalReportId={+finalReportId}
                        onOverwriteButtonClick={handleObsoletePayloadOverwriteButtonClick}
                        onCancelButtonClick={setShowObsoletePayloadModal}
                    />
                )}
                {showExportModal && isDefined(finalReportId) && (
                    <DrefExportModal
                        onCancel={setShowExportModalFalse}
                        id={Number(finalReportId)}
                        applicationType="FINAL_REPORT"
                        isDrefImminentV2={false}
                    />
                )}
            </Page>
        </Tabs>
    );
}
