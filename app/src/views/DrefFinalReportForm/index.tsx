import {
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';
import { useParams } from 'react-router-dom';
import { DownloadTwoLineIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
    Message,
    Tab,
    TabList,
    TabPanel,
    Tabs,
    TopBanner,
} from '@ifrc-go/ui/next';
import { injectClientId } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    randomString,
} from '@togglecorp/fujs';
import {
    removeNull,
    useForm,
} from '@togglecorp/toggle-form';

import DrefExportModal from '#components/domain/DrefExportModal';
import { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import FormFailedToLoadMessage from '#components/next/domain/FormFailedToLoadMessage';
import LanguageMismatchMessage from '#components/next/domain/LanguageMismatchMessage';
import FormErrorAlert from '#components/next/FormErrorAlert';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import useAlert from '#hooks/useAlert';
import {
    DREF_STATUS_APPROVED,
    DREF_STATUS_DRAFT,
    DREF_STATUS_FAILED,
    DREF_STATUS_FINALIZED,
    DREF_TYPE_IMMINENT,
    type TypeOfDrefEnum,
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
import {
    checkTabErrors,
    EARLY_ACTION,
    EARLY_RESPONSE,
} from './common';
import EventDetail from './EventDetail';
import ObsoletePayloadModal from './ObsoletePayloadModal';
import Operation from './Operation';
import Overview from './Overview';
import finalReportSchema, { type FinalReportRequestBody } from './schema';
import Submission from './Submission';

import i18n from './i18n.json';

type GetFinalReportResponse = GoApiResponse<'/api/v2/dref-final-report/{id}/'>;

type TabKeys = 'overview' | 'eventDetail' | 'actions' | 'operation' | 'submission';

function getTabKeyList(typeOfDref: TypeOfDrefEnum | undefined | null) {
    if (typeOfDref === DREF_TYPE_IMMINENT) {
        return [
            'overview',
            'eventDetail',
            'operation',
            'submission',
        ] satisfies TabKeys[];
    }

    return [
        'overview',
        'eventDetail',
        'actions',
        'operation',
        'submission',
    ] satisfies TabKeys[];
}

function getNextStep(
    current: TabKeys,
    direction: 1 | -1,
    typeOfDref: TypeOfDrefEnum | undefined | null,
) {
    const tabKeyList = getTabKeyList(typeOfDref);

    const currentIndex = tabKeyList.findIndex((key) => key === current);

    return tabKeyList[currentIndex + direction];
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { finalReportId } = useParams<{ finalReportId: string }>();

    const alert = useAlert();
    const strings = useTranslation(i18n);

    const tabListRef = useRef<HTMLDivElement>(null);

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
        visibility,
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
                /*
                if ((response.photos_file?.length ?? 0) > 0) {
                    response.photos_file?.forEach((img) => {
                        if (isDefined(img.file)) {
                            newMap[img.id] = img.file;
                        }
                    });
                }
                */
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
                proposed_action,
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
                // Process proposed actions with injected client IDs, defaulting if missing
                proposed_action: isDefined(proposed_action) && proposed_action.length > 1
                    ? proposed_action?.map(
                        (action) => ({
                            ...injectClientId(action),
                            activities: action.activities?.map(injectClientId),
                        }),
                        // NOTE: Sort and display early actions before early response
                    ).sort((a, b) => a.proposed_type - b.proposed_type)
                    : [
                        {
                            client_id: randomString(),
                            proposed_type: EARLY_ACTION,
                        },
                        {
                            client_id: randomString(),
                            proposed_type: EARLY_RESPONSE,
                        },
                    ],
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

    const sourcePlannedInterventionIds = useMemo(
        () => (
            isDefined(sourceOpsUpdateId) ? sourceOpsUpdateResponse : drefResponse
        )?.planned_interventions?.map((intervention) => intervention.id).filter(isDefined),
        [sourceOpsUpdateId, sourceOpsUpdateResponse, drefResponse],
    );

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
            tabListRef.current?.scrollIntoView();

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
                cover_image_file: isNotDefined(result.value.cover_image_file?.id)
                    ? null : result.value.cover_image_file,
                event_map_file: isNotDefined(result.value.event_map_file?.id)
                    ? null : result.value.event_map_file,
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
        tabListRef.current?.scrollIntoView({ behavior: 'smooth' });
        setActiveTab(newTab);
    }, []);

    const nextStep = getNextStep(activeTab, 1, value.type_of_dref);
    const prevStep = getNextStep(activeTab, -1, value.type_of_dref);
    const saveFinalReportPending = updateFinalReportPending;
    const disabled = fetchingFinalReport || saveFinalReportPending;

    const languageMismatch = isDefined(finalReportResponse)
        && currentLanguage !== finalReportResponse.translation_module_original_language;

    const isEditable = useMemo(() => {
        if (isNotDefined(drefId)) {
            return false;
        }

        if (isNotDefined(finalReportResponse)) {
            return false;
        }

        if (languageMismatch) {
            return false;
        }

        const { status } = finalReportResponse;

        if (status === DREF_STATUS_DRAFT
            || status === DREF_STATUS_FINALIZED
            || status === DREF_STATUS_FAILED
        ) {
            return true;
        }

        return false;
    }, [languageMismatch, finalReportResponse, drefId]);

    const readOnly = !isEditable;

    const shouldHideForm = fetchingFinalReport
        || isDefined(finalReportResponseError);

    const tabNameMap: Record<TabKeys, string> = {
        overview: strings.formTabOverviewLabel,
        eventDetail: finalReportResponse?.type_of_dref === DREF_TYPE_IMMINENT
            ? strings.formTabEventDevelopmentLabel
            : strings.formTabEventDetailLabel,
        actions: strings.formTabActionsLabel,
        operation: finalReportResponse?.type_of_dref === DREF_TYPE_IMMINENT
            ? strings.formTabImplementation
            : strings.formTabOperationLabel,
        submission: strings.formTabSubmissionLabel,
    };

    const tabKeyList = getTabKeyList(finalReportResponse?.type_of_dref);

    return (
        <Tabs
            value={activeTab}
            // NOTE: not using handleTabChange here
            onChange={setActiveTab}
            variant="step"
        >
            <Page
                title={strings.formPageTitle}
                heading={strings.formPageHeading}
                description={(
                    <Link
                        href="https://forms.office.com/e/wFQsu0V7Zb"
                        variant="underline"
                        external
                    >
                        {strings.drefFeedbackForm}
                    </Link>
                )}
                variant="form"
                disabled={disabled}
                readOnly={readOnly}
                banner={!fetchingFinalReport && readOnly && (
                    <TopBanner status="warning">
                        {strings.formReadOnlyBannerMessage}
                    </TopBanner>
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
                            disabled={disabled || readOnly}
                        >
                            {strings.formSaveButtonLabel}
                        </Button>
                    </>
                )}
                headerTabs={!shouldHideForm && (
                    <TabList elementRef={tabListRef}>
                        {tabKeyList.map((tabKey, i) => (
                            <Tab
                                key={tabKey}
                                name={tabKey}
                                step={i + 1}
                                errored={checkTabErrors(formError, tabKey)}
                            >
                                {tabNameMap[tabKey]}
                            </Tab>
                        ))}
                    </TabList>
                )}
            >
                {fetchingFinalReport && (
                    <Message
                        heading={strings.formLoadingMessage}
                        pending
                    />
                )}
                {!fetchingFinalReport && languageMismatch && (
                    <LanguageMismatchMessage
                        heading={strings.formNotAvailableInSelectedLanguageMessage}
                        originalLanguage={finalReportResponse?.translation_module_original_language}
                        selectedLanguage={currentLanguage}
                    />
                )}
                {!fetchingFinalReport && isDefined(finalReportResponseError) && (
                    <FormFailedToLoadMessage
                        heading={strings.formLoadErrorTitle}
                        description={finalReportResponseError.value.messageForNotification}
                        helpText={strings.formLoadErrorHelpText}
                    />
                )}
                {!shouldHideForm && (
                    <>
                        <FormErrorAlert error={formError} />
                        <TabPanel name="overview">
                            <Overview
                                visibility={visibility}
                                value={value}
                                setValue={setValue}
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
                                visibility={visibility}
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
                                visibility={visibility}
                                value={value}
                                setFieldValue={setFieldValue}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="operation">
                            <Operation
                                visibility={visibility}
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
                                visibility={visibility}
                                value={value}
                                setFieldValue={setFieldValue}
                                error={formError}
                                readOnly={readOnly}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <ListView layoutOptions={{ align: 'center' }}>
                            <Button
                                name={prevStep ?? activeTab}
                                onClick={handleTabChange}
                                disabled={isNotDefined(prevStep)}
                            >
                                {strings.formBackButtonLabel}
                            </Button>
                            {isDefined(nextStep) ? (
                                <Button
                                    // NOTE: its own element, so the focus does not pass to the
                                    // submit button that replaces it
                                    key="continue"
                                    name={nextStep ?? activeTab}
                                    onClick={handleTabChange}
                                >
                                    {strings.formContinueButtonLabel}
                                </Button>
                            ) : (
                                <Button
                                    key="submit"
                                    name={undefined}
                                    onClick={handleFormSubmit}
                                    disabled={disabled || readOnly}
                                >
                                    {strings.formSaveButtonLabel}
                                </Button>
                            )}
                        </ListView>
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
                        isDrefImminentV2
                    />
                )}
            </Page>
        </Tabs>
    );
}
