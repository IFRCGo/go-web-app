import {
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    useLocation,
    useParams,
} from 'react-router-dom';
import { DownloadTwoLineIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Alert,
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
    analyzeErrors,
    getErrorString,
    removeNull,
    useForm,
} from '@togglecorp/toggle-form';

import DrefExportModal from '#components/domain/DrefExportModal';
import { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import { type EventItem as EventSearchItem } from '#components/next/domain/EventSearchSelectInput';
import FormFailedToLoadMessage from '#components/next/domain/FormFailedToLoadMessage';
import LanguageMismatchMessage from '#components/next/domain/LanguageMismatchMessage';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import {
    DREF_STATUS_DRAFT,
    DREF_STATUS_FAILED,
    DREF_STATUS_FINALIZED,
    ONSET_SUDDEN,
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
    OPERATION_TIMEFRAME_IMMINENT,
    TYPE_IMMINENT,
    TYPE_LOAN,
    type TypeOfDrefEnum,
} from './common';
import DrefImportButton from './DrefImportButton';
import EventDetail from './EventDetail';
import ObsoletePayloadModal from './ObsoletePayloadModal';
import Operation from './Operation';
import Overview from './Overview';
import drefSchema, {
    type DrefRequestBody,
    type DrefRequestPostBody,
    type PartialDref,
} from './schema';
import Submission from './Submission';

import i18n from './i18n.json';

type GetDrefResponse = GoApiResponse<'/api/v2/dref/{id}/'>;

type DrefTabKey = 'overview' | 'eventDetail' | 'actions' | 'operation' | 'submission';

// FIXME: fix typings in server (medium priority)
function getNextStep(current: DrefTabKey, direction: 1 | -1, typeOfDref: TypeOfDrefEnum | '' | undefined) {
    if (typeOfDref === TYPE_LOAN && direction === 1) {
        const mapping: { [key in DrefTabKey]?: DrefTabKey } = {
            overview: 'eventDetail',
            eventDetail: 'submission',
        };
        return mapping[current];
    }
    if (typeOfDref === TYPE_LOAN && direction === -1) {
        const mapping: { [key in DrefTabKey]?: DrefTabKey } = {
            submission: 'eventDetail',
            eventDetail: 'overview',
        };
        return mapping[current];
    }
    if (typeOfDref === TYPE_IMMINENT && direction === 1) {
        const mapping: { [key in DrefTabKey]?: DrefTabKey } = {
            overview: 'eventDetail',
            eventDetail: 'operation',
            operation: 'submission',
        };
        return mapping[current];
    }
    if (typeOfDref === TYPE_IMMINENT && direction === -1) {
        const mapping: { [key in DrefTabKey]?: DrefTabKey } = {
            submission: 'operation',
            operation: 'eventDetail',
            eventDetail: 'overview',
        };
        return mapping[current];
    }
    if (direction === 1) {
        const mapping: { [key in DrefTabKey]?: DrefTabKey } = {
            overview: 'eventDetail',
            eventDetail: 'actions',
            actions: 'operation',
            operation: 'submission',
        };
        return mapping[current];
    }
    if (direction === -1) {
        const mapping: { [key in DrefTabKey]?: DrefTabKey } = {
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
    const { drefId } = useParams<{ drefId: string }>();
    const { state: navigationState } = useLocation();
    // A new DREF can be seeded with any partial form value passed via router state
    // (e.g. from the DREF decision tree); an existing DREF loads from the API instead.
    const initialValueFromRouteState = isNotDefined(drefId)
        ? (navigationState as PartialDref | null)
        : undefined;

    // set by the Emergency page's "Create DREF Application" action
    const prefilledEventId = useMemo(
        () => {
            if (isDefined(drefId)) {
                return undefined;
            }

            const eventIdFromState = Number(navigationState?.event);
            return Number.isFinite(eventIdFromState) && eventIdFromState > 0
                ? eventIdFromState
                : undefined;
        },
        [drefId, navigationState],
    );

    const alert = useAlert();
    const { navigate } = useRouting();
    const strings = useTranslation(i18n);

    const tabListRef = useRef<HTMLDivElement>(null);

    const [activeTab, setActiveTab] = useState<DrefTabKey>('overview');
    const [fileIdToUrlMap, setFileIdToUrlMap] = useState<Record<number, string>>({});
    const currentLanguage = useCurrentLanguage();

    const [
        showObsoletePayloadModal,
        setShowObsoletePayloadModal,
    ] = useState(false);

    const [showExportModal, {
        setTrue: setShowExportModalTrue,
        setFalse: setShowExportModalFalse,
    }] = useBooleanState(false);
    const lastModifiedAtRef = useRef<string | undefined>(undefined);

    const [districtOptions, setDistrictOptions] = useState<
        DistrictItem[] | undefined | null
    >([]);
    const [eventOptions, setEventOptions] = useState<
        EventSearchItem[] | undefined | null
    >([]);

    const {
        value,
        error: formError,
        setFieldValue,
        validate,
        setError,
        setValue,
    } = useForm(
        drefSchema,
        {
            value: {
                operation_timeframe_imminent: OPERATION_TIMEFRAME_IMMINENT,
                ...initialValueFromRouteState,
                // Route-state seeding skips the type select's change handler,
                // which derives these fields; without them the imminent-only
                // inputs (proposed actions) do not render.
                ...(initialValueFromRouteState?.type_of_dref === TYPE_IMMINENT ? {
                    type_of_onset: initialValueFromRouteState.type_of_onset ?? ONSET_SUDDEN,
                    proposed_action: initialValueFromRouteState.proposed_action ?? [
                        {
                            client_id: randomString(),
                            proposed_type: EARLY_ACTION,
                        },
                        {
                            client_id: randomString(),
                            proposed_type: EARLY_RESPONSE,
                        },
                    ],
                } : undefined),
                ...(isDefined(prefilledEventId) ? { event: prefilledEventId } : undefined),
            },
        },
    );

    const handleDrefLoad = useCallback(
        (response: GetDrefResponse) => {
            lastModifiedAtRef.current = response?.modified_at;

            setFileIdToUrlMap((prevMap) => {
                const newMap = {
                    ...prevMap,
                };

                const {
                    supporting_document_details,
                    assessment_report_details,
                    event_map_file,
                    cover_image_file,
                    images_file,
                    disaster_category_analysis_details,
                    targeting_strategy_support_file_details,
                    budget_file_details,
                    scenario_analysis_supporting_document_details,
                    contingency_plans_supporting_document_details,
                } = response;

                if (
                    supporting_document_details
                    && supporting_document_details.id
                    && supporting_document_details.file
                ) {
                    newMap[
                        supporting_document_details.id
                    ] = supporting_document_details.file;
                }

                if (
                    assessment_report_details
                    && assessment_report_details.id
                    && assessment_report_details.file
                ) {
                    newMap[
                        assessment_report_details.id
                    ] = assessment_report_details.file;
                }

                if (
                    event_map_file
                    && event_map_file.id
                    && event_map_file.file
                ) {
                    newMap[event_map_file.id] = event_map_file.file;
                }

                if (
                    cover_image_file
                    && cover_image_file.id
                    && cover_image_file.file
                ) {
                    newMap[cover_image_file.id] = cover_image_file.file;
                }

                if ((images_file?.length ?? 0) > 0) {
                    images_file?.forEach((img) => {
                        if (isDefined(img.file) && isDefined(img.id)) {
                            newMap[img.id] = img.file;
                        }
                    });
                }

                if (
                    disaster_category_analysis_details
                    && disaster_category_analysis_details.id
                    && disaster_category_analysis_details.file
                ) {
                    newMap[
                        disaster_category_analysis_details.id
                    ] = disaster_category_analysis_details.file;
                }

                if (
                    targeting_strategy_support_file_details
                    && targeting_strategy_support_file_details.id
                    && targeting_strategy_support_file_details.file
                ) {
                    newMap[
                        targeting_strategy_support_file_details.id
                    ] = targeting_strategy_support_file_details.file;
                }
                if (
                    scenario_analysis_supporting_document_details
                    && scenario_analysis_supporting_document_details.id
                    && scenario_analysis_supporting_document_details.file
                ) {
                    newMap[
                        scenario_analysis_supporting_document_details.id
                    ] = scenario_analysis_supporting_document_details.file;
                }

                if (
                    contingency_plans_supporting_document_details
                    && contingency_plans_supporting_document_details.id
                    && contingency_plans_supporting_document_details.file
                ) {
                    newMap[
                        contingency_plans_supporting_document_details.id
                    ] = contingency_plans_supporting_document_details.file;
                }

                if (
                    budget_file_details
                    && budget_file_details.id
                    && budget_file_details.file
                ) {
                    newMap[budget_file_details.id] = budget_file_details.file;
                }

                return newMap;
            });
        },
        [],
    );

    const loadResponseToFormValue = useCallback((response: GetDrefResponse) => {
        handleDrefLoad(response);

        const {
            planned_interventions,
            proposed_action,
            needs_identified,
            national_society_actions,
            risk_security,
            event_map_file,
            cover_image_file,
            images_file,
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
            proposed_action: isDefined(proposed_action)
                && proposed_action.length > 1 ? proposed_action?.map(
                    (action) => ({
                        ...injectClientId(action),
                        activities: action.activities?.map(injectClientId),
                    }),
                    // NOTE: Display early actions before early response
                ).sort((a, b) => a.proposed_type - b.proposed_type) : [
                    {
                        client_id: randomString(),
                        proposed_type: EARLY_ACTION,
                    },
                    {
                        client_id: randomString(),
                        proposed_type: EARLY_RESPONSE,
                    },
                ],
            // NOTE: If an old DREF imminent application is edited,
            // the operation timeframe gets overridden.
            operation_timeframe_imminent: OPERATION_TIMEFRAME_IMMINENT,
            source_information: source_information?.map(injectClientId),
            needs_identified: needs_identified?.map(injectClientId),
            national_society_actions: national_society_actions?.map(injectClientId),
            risk_security: risk_security?.map(injectClientId),
            event_map_file: isDefined(event_map_file)
                ? injectClientId(event_map_file)
                : undefined,
            cover_image_file: isDefined(cover_image_file)
                ? injectClientId(cover_image_file)
                : undefined,
            images_file: images_file?.map(injectClientId),
        });

        setDistrictOptions(response.district_details);
    }, [handleDrefLoad, setValue]);

    const {
        pending: fetchingDref,
        response: drefResponse,
        error: drefResponseError,
    } = useRequest({
        skip: isFalsyString(drefId),
        url: '/api/v2/dref/{id}/',
        pathVariables: isDefined(drefId) ? {
            id: drefId,
        } : undefined,
        onSuccess: (response) => loadResponseToFormValue(response),
    });

    const {
        pending: updateDrefPending,
        trigger: updateDref,
    } = useLazyRequest({
        url: '/api/v2/dref/{id}/',
        method: 'PATCH',
        pathVariables: isDefined(drefId) ? { id: drefId } : undefined,
        body: (formFields: DrefRequestBody) => formFields,
        useCurrentLanguageForMutation: true,
        onSuccess: (response) => {
            alert.show(
                strings.formSaveRequestSuccessMessage,
                { variant: 'success' },
            );
            loadResponseToFormValue(response);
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
                    match = matchArray(locations, ['national_society_actions', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.national_society_actions?.[index!]?.client_id;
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
                    match = matchArray(locations, ['proposed_action', NUM, 'activities', NUM]);
                    if (isDefined(match)) {
                        const [proposed_action_index, index] = match;
                        // eslint-disable-next-line max-len
                        return value?.proposed_action?.[proposed_action_index!]?.activities?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['proposed_action', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.proposed_action?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['source_information', NUM, 'source_link', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.source_information?.[index!]?.source_link;
                    }
                    match = matchArray(locations, ['source_information', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.source_information?.[index!]?.client_id;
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

    const {
        pending: createDrefPending,
        trigger: createDref,
    } = useLazyRequest({
        url: '/api/v2/dref/',
        method: 'POST',
        body: (formFields: DrefRequestPostBody) => formFields,
        useCurrentLanguageForMutation: true,
        onSuccess: (response) => {
            alert.show(
                strings.formSaveRequestSuccessMessage,
                { variant: 'success' },
            );
            navigate(
                'drefApplicationForm',
                { params: { drefId: response.id } },
            );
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
                    match = matchArray(locations, ['national_society_actions', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.national_society_actions?.[index!]?.client_id;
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
                    match = matchArray(locations, ['proposed_action', NUM, 'activities', NUM]);
                    if (isDefined(match)) {
                        const [proposed_action_index, index] = match;
                        // eslint-disable-next-line max-len
                        return value?.proposed_action?.[proposed_action_index!]?.activities?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['proposed_action', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.proposed_action?.[index!]?.client_id;
                    }
                    match = matchArray(locations, ['source_information', NUM, 'source_link', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.source_information?.[index!]?.source_link;
                    }
                    match = matchArray(locations, ['source_information', NUM]);
                    if (isDefined(match)) {
                        const [index] = match;
                        return value?.source_information?.[index!]?.client_id;
                    }
                    return undefined;
                },
            ));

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

            if (isDefined(drefId)) {
                updateDref({
                    ...result.value,
                    modified_at: modifiedAt ?? lastModifiedAtRef.current,
                    glide_codes: sanitizeGlideCodes(result.value.glide_codes),
                    cover_image_file: isNotDefined(result.value.cover_image_file?.id)
                        ? null : result.value.cover_image_file,
                    event_map_file: isNotDefined(result.value.event_map_file?.id)
                        ? null : result.value.event_map_file,
                } as DrefRequestBody);
            } else {
                createDref({
                    ...result.value,
                    modified_at: modifiedAt ?? lastModifiedAtRef.current,
                    glide_codes: sanitizeGlideCodes(result.value.glide_codes),
                    cover_image_file: isNotDefined(result.value.cover_image_file?.id)
                        ? null : result.value.cover_image_file,
                    event_map_file: isNotDefined(result.value.event_map_file?.id)
                        ? null : result.value.cover_image_file,
                } as DrefRequestPostBody);
            }
        },
        [validate, setError, updateDref, createDref, drefId],
    );

    const handleObsoletePayloadOverwriteButtonClick = useCallback(
        (newModifiedAt: string | undefined) => {
            setShowObsoletePayloadModal(false);
            // FIXME: Why not just set lastModifiedAtRef.current,
            handleFormSubmit(newModifiedAt);
        },
        [handleFormSubmit],
    );

    const handleTabChange = useCallback((newTab: DrefTabKey) => {
        tabListRef.current?.scrollIntoView({ behavior: 'smooth' });
        setActiveTab(newTab);
    }, []);

    const nextStep = getNextStep(activeTab, 1, value.type_of_dref);
    const prevStep = getNextStep(activeTab, -1, value.type_of_dref);
    const saveDrefPending = createDrefPending || updateDrefPending;
    const disabled = fetchingDref || saveDrefPending;

    // NOTE: this also covers the case where DREF is finalized
    // and the user's language is not english
    const languageMismatch = isDefined(drefResponse)
        && currentLanguage !== drefResponse.translation_module_original_language;

    const isEditable = useMemo(() => {
        // New DREF
        if (isNotDefined(drefId)) {
            return true;
        }

        if (isNotDefined(drefResponse)) {
            return false;
        }

        if (languageMismatch) {
            return false;
        }

        const { status } = drefResponse;

        if (status === DREF_STATUS_DRAFT
            || status === DREF_STATUS_FINALIZED
            || status === DREF_STATUS_FAILED
        ) {
            return true;
        }

        return false;
    }, [languageMismatch, drefResponse, drefId]);

    const readOnly = !isEditable;

    const shouldHideForm = fetchingDref
        || isDefined(drefResponseError);

    const formErrorMessage = getErrorString(formError)
        ?? (analyzeErrors(formError) ? strings.formErrorFallbackMessage : undefined);

    type Tab = {
        key: DrefTabKey;
        label: string;
    }

    const tabs = useMemo<Tab[]>(() => {
        const defaultTabs: Tab[] = [
            { key: 'overview', label: strings.formTabOverviewLabel },
            { key: 'eventDetail', label: strings.formTabEventDetailLabel },
            { key: 'actions', label: strings.formTabActionsLabel },
            { key: 'operation', label: strings.formTabOperationLabel },
            { key: 'submission', label: strings.formTabSubmissionLabel },
        ];

        if (isNotDefined(value)) {
            return defaultTabs;
        }

        const { type_of_dref } = value;

        if (isNotDefined(type_of_dref)) {
            return defaultTabs;
        }

        if (type_of_dref === TYPE_IMMINENT) {
            return [
                { key: 'overview', label: strings.formTabOverviewLabel },
                { key: 'eventDetail', label: strings.formTabScenarioAnalysisLabel },
                { key: 'operation', label: strings.formTabPlanLabel },
                { key: 'submission', label: strings.formTabSubmissionLabel },
            ] satisfies Tab[];
        }

        if (type_of_dref === TYPE_LOAN) {
            return [
                { key: 'overview', label: strings.formTabOverviewLabel },
                { key: 'eventDetail', label: strings.formTabEventDetailLabel },
                { key: 'submission', label: strings.formTabSubmissionLabel },
            ];
        }

        return defaultTabs;
    }, [value, strings]);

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
                banner={!fetchingDref && readOnly && (
                    <TopBanner status="warning">
                        {strings.formReadOnlyBannerMessage}
                    </TopBanner>
                )}
                actions={(
                    <>
                        {isNotDefined(drefId) && (
                            <DrefImportButton
                                onImport={setValue}
                            />
                        )}
                        {value.type_of_dref !== TYPE_LOAN && isDefined(drefId) && (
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
                navigation={!shouldHideForm && (
                    <TabList elementRef={tabListRef}>
                        {tabs.map((tab, i) => (
                            <Tab
                                key={tab.key}
                                name={tab.key}
                                step={i + 1}
                                errored={checkTabErrors(formError, tab.key)}
                            >
                                {tab.label}
                            </Tab>
                        ))}
                    </TabList>
                )}
            >
                {fetchingDref && (
                    <Message
                        heading={strings.formLoadingMessage}
                        pending
                    />
                )}
                {!fetchingDref && languageMismatch && (
                    <LanguageMismatchMessage
                        heading={strings.formEditNotAvailableInSelectedLanguageMessage}
                        originalLanguage={drefResponse?.translation_module_original_language}
                        selectedLanguage={currentLanguage}
                    />
                )}
                {isDefined(drefResponseError) && (
                    <FormFailedToLoadMessage
                        heading={strings.formLoadErrorTitle}
                        description={drefResponseError.value.messageForNotification}
                    />
                )}
                {!shouldHideForm && (
                    <>
                        {isDefined(formErrorMessage) && (
                            <Alert
                                name="form-error"
                                status="negative"
                                heading={formErrorMessage}
                                withoutCloseButton
                            />
                        )}
                        <TabPanel name="overview">
                            <Overview
                                value={value}
                                readOnly={readOnly}
                                setFieldValue={setFieldValue}
                                setValue={setValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                disabled={disabled}
                                districtOptions={districtOptions}
                                setDistrictOptions={setDistrictOptions}
                                eventOptions={eventOptions}
                                setEventOptions={setEventOptions}
                            />
                        </TabPanel>
                        <TabPanel name="eventDetail">
                            <EventDetail
                                value={value}
                                readOnly={readOnly}
                                setFieldValue={setFieldValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="actions">
                            <Actions
                                value={value}
                                readOnly={readOnly}
                                setFieldValue={setFieldValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="operation">
                            <Operation
                                value={value}
                                readOnly={readOnly}
                                setFieldValue={setFieldValue}
                                setValue={setValue}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                error={formError}
                                disabled={disabled}
                            />
                        </TabPanel>
                        <TabPanel name="submission">
                            <Submission
                                readOnly={readOnly}
                                value={value}
                                setFieldValue={setFieldValue}
                                error={formError}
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
                        </ListView>
                    </>
                )}
                {isTruthyString(drefId) && showObsoletePayloadModal && (
                    <ObsoletePayloadModal
                        drefId={+drefId}
                        onOverwriteButtonClick={handleObsoletePayloadOverwriteButtonClick}
                        onCancelButtonClick={setShowObsoletePayloadModal}
                    />
                )}
                {showExportModal && (
                    <DrefExportModal
                        onCancel={setShowExportModalFalse}
                        id={Number(drefId)}
                        applicationType="DREF"
                        drefType={value?.type_of_dref}
                    />
                )}
            </Page>
        </Tabs>
    );
}
