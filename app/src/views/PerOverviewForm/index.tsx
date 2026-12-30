import {
    useCallback,
    useRef,
    useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
    useOutletContext,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    DateInput,
    FieldGroup,
    FormSection,
    ListView,
    NumberInput,
    SelectInput,
    TabPage,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    stringNameSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    useForm,
} from '@togglecorp/toggle-form';

import GoMultiFileInput from '#components/next/domain/GoMultiFileInput';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useUserMe from '#hooks/domain/useUserMe';
import useAlertContext from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import {
    PER_PHASE_ASSESSMENT,
    PER_PHASE_OVERVIEW,
} from '#utils/domain/per';
import type { PerProcessOutletContext } from '#utils/outletContext';
import {
    type GoApiResponse,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import {
    overviewSchema,
    type PartialOverviewFormFields,
    type PerOverviewRequestBody,
} from './schema';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type PerOverviewAssessmentMethods = NonNullable<GlobalEnumsResponse['per_overviewassessmentmethods']>[number];

function perAssessmentMethodsKeySelector(option: PerOverviewAssessmentMethods) {
    return option.key;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const alert = useAlertContext();
    const showValidationErrorAlert = useValidationErrorAlert();
    const { navigate } = useRouting();
    const { perId } = useParams<{ perId: string }>();
    const {
        statusResponse,
        actionDivRef,
        refetchStatusResponse,
        readOnly,
    } = useOutletContext<PerProcessOutletContext>();

    const { per_overviewassessmentmethods } = useGlobalEnums();
    const userMe = useUserMe();

    const formContentRef = useRef<HTMLDivElement>(null);
    const isSettingUpProcess = useRef(false);

    const {
        value,
        setValue,
        setFieldValue,
        error: formError,
        setError,
        validate,
    } = useForm(
        overviewSchema,
        // FIXME: use value from enum
        { value: { assessment_method: 'per' } },
        isSettingUpProcess,
    );

    const [
        fileIdToUrlMap,
        setFileIdToUrlMap,
    ] = useState<Record<number, string>>({});

    const {
        response: perOptionsResponse,
        pending: perOptionsPending,
    } = useRequest({
        url: '/api/v2/per-options/',
    });

    const {
        pending: fetchingPerOverview,
        // response: perOverviewResponse,
        error: perOverviewResponseError,
    } = useRequest({
        skip: isNotDefined(perId),
        url: '/api/v2/per-overview/{id}/',
        pathVariables: {
            id: Number(perId),
        },
        onSuccess: (response) => {
            const {
                orientation_documents_details,
                ...formValues
            } = response;

            setFileIdToUrlMap(
                (prevValue) => ({
                    ...prevValue,
                    ...listToMap(
                        orientation_documents_details ?? [],
                        (document) => document.id,
                        (document) => document.file,
                    ),
                }),
            );

            setValue(formValues);
        },
    });

    useRequest({
        url: '/api/v2/country/{id}/latest-per-overview/',
        skip: isNotDefined(value?.country) || isDefined(value?.is_draft),
        pathVariables: {
            id: Number(value?.country),
        },
        onSuccess: (response) => {
            const lastAssessment = response;
            if (lastAssessment) {
                const lastAssessmentNumber = lastAssessment.assessment_number ?? 0;
                setFieldValue(lastAssessmentNumber + 1, 'assessment_number');
                setFieldValue(lastAssessment.date_of_assessment, 'date_of_previous_assessment');
                setFieldValue(lastAssessment.type_of_assessment.id, 'type_of_previous_assessment');
            } else {
                setFieldValue(1, 'assessment_number');
            }
        },
    });

    const {
        trigger: updatePerOverview,
        pending: updatePerPending,
    } = useLazyRequest({
        url: '/api/v2/per-overview/{id}/',
        method: 'PATCH',
        pathVariables: isDefined(perId) ? {
            id: Number(perId),
        } : undefined,
        body: (ctx: PerOverviewRequestBody) => ctx,
        onSuccess: (response) => {
            alert.show(
                strings.saveRequestSuccessMessage,
                { variant: 'success' },
            );

            refetchStatusResponse();

            // Redirect from new form to edit route
            if (isNotDefined(perId) && response.phase === PER_PHASE_OVERVIEW) {
                navigate(
                    'perOverviewForm',
                    { params: { perId: response.id } },
                );
            }

            // Redirect to assessment form
            if (response.phase === PER_PHASE_ASSESSMENT && value?.is_draft !== false) {
                navigate(
                    'perAssessmentForm',
                    { params: { perId: response.id } },
                );

                // Move the page position to top when moving on to next step
                window.scrollTo(0, 0);
            }
        },
        onFailure: ({
            value: {
                messageForNotification,
                formErrors,
            },
            debugMessage,
        }) => {
            setError(transformObjectError(formErrors, () => undefined));
            alert.show(
                strings.saveRequestFailureMessage,
                {
                    variant: 'danger',
                    debugMessage,
                    description: messageForNotification,
                },
            );
        },
    });

    const {
        trigger: createPerOverview,
        pending: createPerPending,
    } = useLazyRequest({
        url: '/api/v2/per-overview/',
        method: 'POST',
        body: (ctx: PerOverviewRequestBody) => ctx,
        onSuccess: (response) => {
            alert.show(
                strings.saveRequestSuccessMessage,
                { variant: 'success' },
            );

            refetchStatusResponse();

            // Redirect from new form to edit route
            if (isNotDefined(perId) && response.phase === PER_PHASE_OVERVIEW) {
                navigate(
                    'perOverviewForm',
                    { params: { perId: response.id } },
                );
            }

            // Redirect to assessment form
            if (response.phase === PER_PHASE_ASSESSMENT) {
                navigate(
                    'perAssessmentForm',
                    { params: { perId: response.id } },
                );
            }
            // Move the page position to top when moving on to next step
            window.scrollTo(0, 0);
        },
        onFailure: ({
            value: {
                messageForNotification,
                formErrors,
            },
            debugMessage,
        }) => {
            setError(transformObjectError(formErrors, () => undefined));
            alert.show(
                strings.saveRequestFailureMessage,
                {
                    variant: 'danger',
                    debugMessage,
                    description: messageForNotification,
                },
            );
        },
        useCurrentLanguageForMutation: true,
    });

    const handleSubmit = useCallback(
        (formValues: PartialOverviewFormFields) => {
            if (isDefined(perId)) {
                updatePerOverview({
                    ...formValues,
                    is_draft: formValues.is_draft ?? true,
                } as PerOverviewRequestBody);
            } else {
                createPerOverview({
                    ...formValues,
                    is_draft: formValues.is_draft ?? true,
                } as PerOverviewRequestBody);
            }
        },
        [perId, updatePerOverview, createPerOverview],
    );

    const handleFinalSubmit = useCallback(
        (formValues: PartialOverviewFormFields) => {
            if (isDefined(perId)) {
                updatePerOverview({
                    ...formValues,
                    is_draft: false,
                } as PerOverviewRequestBody);
            } else {
                createPerOverview({
                    ...formValues,
                    is_draft: false,
                } as PerOverviewRequestBody);
            }
        },
        [perId, updatePerOverview, createPerOverview],
    );

    const handleFormError = useCallback(() => {
        setTimeout(() => formContentRef.current?.scrollIntoView(), 200);
        showValidationErrorAlert();
    }, [showValidationErrorAlert]);

    const handleSetupPerProcess = useCallback(() => {
        isSettingUpProcess.current = true;
        const handler = createSubmitHandler(
            validate,
            setError,
            handleFinalSubmit,
            handleFormError,
        );
        handler();
        isSettingUpProcess.current = false;
    }, [handleFormError, handleFinalSubmit, validate, setError]);

    const handleSave = useCallback(() => {
        const handler = createSubmitHandler(
            validate,
            setError,
            handleSubmit,
            handleFormError,
        );
        handler();
    }, [handleFormError, handleSubmit, validate, setError]);
    const error = getErrorObject(formError);

    const currentPerStep = statusResponse?.phase;
    const submissionDisabled = readOnly
        || (isDefined(currentPerStep) && currentPerStep !== PER_PHASE_OVERVIEW);

    const partialReadOnly = value?.is_draft === false;
    // NOTE: these fields cannot be changed once the process is set up
    const setupFieldReadOnly = partialReadOnly || readOnly;

    const dataPending = fetchingPerOverview;
    const savePerPending = createPerPending || updatePerPending;
    const disabled = savePerPending;

    return (
        <TabPage
            elementRef={formContentRef}
            pending={dataPending}
            errored={isDefined(perOverviewResponseError)}
            messages={{ errored: perOverviewResponseError?.value?.messageForNotification }}
            disabled={disabled}
            readOnly={readOnly}
        >
            {/* eslint-disable-next-line max-len */}
            {/* FIXME(frozenhelium): actionDivRef.current is read in render to mount the portal; valid DOM pattern */}
            {/* eslint-disable-next-line react-hooks/refs */}
            {actionDivRef.current && createPortal(
                <Button
                    name={undefined}
                    onClick={handleSave}
                    disabled={dataPending || savePerPending || readOnly}
                >
                    {strings.saveButtonLabel}
                </Button>,
                // eslint-disable-next-line react-hooks/refs
                actionDivRef.current,
            )}
            <FormErrorAlert error={formError} />
            <FormSection
                heading={partialReadOnly
                    ? strings.overviewEditHeading
                    : strings.overviewSetupHeading}
            >
                <FieldGroup
                    heading={strings.nationalSocietyInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <NationalSocietySelectInput
                        name="country"
                        ariaLabel={strings.nationalSocietyInputLabel}
                        onChange={setFieldValue}
                        value={value?.country}
                        error={getErrorString(error?.country)}
                        readOnly={setupFieldReadOnly}
                        regions={!userMe?.is_superuser
                            ? userMe?.is_per_admin_for_regions : undefined}
                        countries={!userMe?.is_superuser
                            ? userMe?.is_per_admin_for_countries : undefined}
                        autoFocus
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.orientationSectionHeading}
            >
                <FieldGroup
                    heading={strings.dateOfOrientationInputLabel}
                    description={strings.dateOfOrientationInputDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required={isNotDefined(value?.date_of_assessment)}
                >
                    <DateInput
                        name="date_of_orientation"
                        ariaLabel={strings.dateOfOrientationInputLabel}
                        onChange={setFieldValue}
                        value={value?.date_of_orientation}
                        error={getErrorString(error?.date_of_orientation)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup heading={strings.uploadADocInputLabel}>
                    <GoMultiFileInput
                        name="orientation_documents"
                        accept=".docx, .pdf"
                        url="/api/v2/per-file/multiple/"
                        value={value?.orientation_documents}
                        onChange={setFieldValue}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                        error={getErrorString(error?.orientation_documents)}
                    >
                        {strings.uploadButtonLabel}
                    </GoMultiFileInput>
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.assessmentSectionHeading}
            >
                <FieldGroup
                    heading={strings.dateOfAssessmentInputLabel}
                    description={strings.dateOfAssessmentInputDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required={isNotDefined(value?.date_of_orientation)}
                >
                    <DateInput
                        name="date_of_assessment"
                        ariaLabel={strings.dateOfAssessmentInputLabel}
                        onChange={setFieldValue}
                        value={value?.date_of_assessment}
                        error={getErrorString(error?.date_of_assessment)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.typeOfAssessmentInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required={isDefined(value.date_of_assessment)}
                >
                    <SelectInput
                        name="type_of_assessment"
                        ariaLabel={strings.typeOfAssessmentInputLabel}
                        options={perOptionsResponse?.overviewassessmenttypes}
                        keySelector={numericIdSelector}
                        labelSelector={stringNameSelector}
                        onChange={setFieldValue}
                        value={value?.type_of_assessment}
                        error={getErrorString(error?.type_of_assessment)}
                        readOnly={setupFieldReadOnly}
                        disabled={disabled || perOptionsPending}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.dateOfPreviousPerAssessmentInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <DateInput
                        name="date_of_previous_assessment"
                        ariaLabel={strings.dateOfPreviousPerAssessmentInputLabel}
                        onChange={setFieldValue}
                        value={value?.date_of_previous_assessment}
                        error={getErrorString(error?.date_of_previous_assessment)}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.typeOfPreviousPerAssessmentInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <SelectInput
                        name="type_of_previous_assessment"
                        ariaLabel={strings.typeOfPreviousPerAssessmentInputLabel}
                        options={perOptionsResponse?.overviewassessmenttypes}
                        keySelector={numericIdSelector}
                        labelSelector={stringNameSelector}
                        onChange={setFieldValue}
                        value={value?.type_of_previous_assessment}
                        error={getErrorString(error?.type_of_previous_assessment)}
                        disabled={disabled || perOptionsPending}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.branchesInvolvedInputLabel}
                    description={strings.branchesInvolvedInputDescription}
                >
                    <TextInput
                        name="branches_involved"
                        ariaLabel={strings.branchesInvolvedInputLabel}
                        value={value?.branches_involved}
                        onChange={setFieldValue}
                        error={getErrorString(error?.branches_involved)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.whatMethodHasThisAssessmentUsedInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <SelectInput
                        name="assessment_method"
                        ariaLabel={strings.whatMethodHasThisAssessmentUsedInputLabel}
                        options={per_overviewassessmentmethods}
                        value={value?.assessment_method}
                        keySelector={perAssessmentMethodsKeySelector}
                        labelSelector={stringValueSelector}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assessment_method)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.epiConsiderationsInputLabel}
                    description={strings.epiConsiderationsInputDescription}
                >
                    <BooleanInput
                        name="assess_preparedness_of_country"
                        ariaLabel={strings.epiConsiderationsInputLabel}
                        value={value?.assess_preparedness_of_country}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assess_preparedness_of_country)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.urbanConsiderationsInputLabel}
                    description={strings.urbanConsiderationsInputDescription}
                >
                    <BooleanInput
                        name="assess_urban_aspect_of_country"
                        ariaLabel={strings.urbanConsiderationsInputLabel}
                        value={value?.assess_urban_aspect_of_country}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assess_urban_aspect_of_country)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.climateAndEnvironmentalConsiderationsInputLabel}
                    description={strings.climateAndEnvironmentalConsiderationsInputDescription}
                >
                    <BooleanInput
                        name="assess_climate_environment_of_country"
                        ariaLabel={strings.climateAndEnvironmentalConsiderationsInputLabel}
                        value={value?.assess_climate_environment_of_country}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assess_climate_environment_of_country)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.migrationConsiderationsInputLabel}
                    description={strings.migrationConsiderationsInputDescription}
                >
                    <BooleanInput
                        name="assess_migration_aspect_of_country"
                        ariaLabel={strings.migrationConsiderationsInputLabel}
                        value={value?.assess_migration_aspect_of_country}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assess_migration_aspect_of_country)}
                        readOnly={setupFieldReadOnly}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.processCycleHeading}
            >
                <FieldGroup
                    heading={strings.perProcessCycleNumberInputLabel}
                    description={strings.assessmentNumberInputDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="assessment_number"
                        ariaLabel={strings.perProcessCycleNumberInputLabel}
                        value={value?.assessment_number}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assessment_number)}
                        readOnly
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.workPlanHeading}
            >
                <FieldGroup
                    heading={strings.workPlanDevelopmentDateInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <DateInput
                        name="workplan_development_date"
                        ariaLabel={strings.workPlanDevelopmentDateInputLabel}
                        value={value?.workplan_development_date}
                        error={getErrorString(error?.workplan_development_date)}
                        onChange={setFieldValue}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.workPlanRevisionDateInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <DateInput
                        name="workplan_revision_date"
                        ariaLabel={strings.workPlanRevisionDateInputLabel}
                        onChange={setFieldValue}
                        value={value?.workplan_revision_date}
                        error={getErrorString(error?.workplan_revision_date)}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.contactInformationInputLabel}
            >
                <FieldGroup
                    heading={strings.nsFocalPointInputLabel}
                    description={strings.nsFocalPointInputDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="ns_focal_point_name"
                        label={strings.focalPointNameInputLabel}
                        value={value?.ns_focal_point_name}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_focal_point_name)}
                    />
                    <TextInput
                        name="ns_focal_point_email"
                        label={strings.focalPointEmailInputLabel}
                        value={value?.ns_focal_point_email}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_focal_point_email)}
                    />
                    <TextInput
                        name="ns_focal_point_phone"
                        label={strings.focalPointPhoneNumberInputLabel}
                        value={value?.ns_focal_point_phone}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_focal_point_phone)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.nsSecondFocalPointInputLabel}
                    description={strings.nsSecondFocalPointInputDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="ns_second_focal_point_name"
                        label={strings.focalPointNameInputLabel}
                        value={value?.ns_second_focal_point_name}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_second_focal_point_name)}
                    />
                    <TextInput
                        name="ns_second_focal_point_email"
                        label={strings.focalPointEmailInputLabel}
                        value={value?.ns_second_focal_point_email}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_second_focal_point_email)}
                    />
                    <TextInput
                        name="ns_second_focal_point_phone"
                        label={strings.focalPointPhoneNumberInputLabel}
                        value={value?.ns_second_focal_point_phone}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_second_focal_point_phone)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.partnerFocalPointInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="partner_focal_point_name"
                        label={strings.focalPointNameInputLabel}
                        value={value?.partner_focal_point_name}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partner_focal_point_name)}
                    />
                    <TextInput
                        name="partner_focal_point_email"
                        label={strings.focalPointEmailInputLabel}
                        value={value?.partner_focal_point_email}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partner_focal_point_email)}
                    />
                    <TextInput
                        name="partner_focal_point_phone"
                        label={strings.focalPointPhoneNumberInputLabel}
                        value={value?.partner_focal_point_phone}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partner_focal_point_phone)}
                    />
                    <TextInput
                        name="partner_focal_point_organization"
                        label={strings.focalPointOrganizationInputLabel}
                        value={value?.partner_focal_point_organization}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partner_focal_point_organization)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.perFacilitatorInputLabel}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="facilitator_name"
                        label={strings.focalPointNameInputLabel}
                        value={value?.facilitator_name}
                        onChange={setFieldValue}
                        error={getErrorString(error?.facilitator_name)}
                    />
                    <TextInput
                        name="facilitator_email"
                        label={strings.focalPointEmailInputLabel}
                        value={value?.facilitator_email}
                        onChange={setFieldValue}
                        error={getErrorString(error?.facilitator_email)}
                    />
                    <TextInput
                        name="facilitator_phone"
                        label={strings.focalPointPhoneNumberInputLabel}
                        value={value?.facilitator_phone}
                        onChange={setFieldValue}
                        error={getErrorString(error?.facilitator_phone)}
                    />
                    <TextInput
                        name="facilitator_contact"
                        label={strings.otherContactMethodInputLabel}
                        value={value?.facilitator_contact}
                        onChange={setFieldValue}
                        error={getErrorString(error?.facilitator_contact)}
                    />
                </FieldGroup>
            </FormSection>
            <ListView layoutOptions={{ align: 'center' }}>
                <Button
                    name={undefined}
                    onConfirm={handleSetupPerProcess}
                    confirmHeading={strings.submitConfirmHeading}
                    confirmMessage={strings.submitConfirmMessage}
                    disabled={submissionDisabled || savePerPending}
                >
                    {strings.submitButtonLabel}
                </Button>
            </ListView>
        </TabPage>
    );
}

Component.displayName = 'PerOverviewForm';
