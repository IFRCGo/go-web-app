import {
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Checkbox,
    Description,
    Dialog,
    FieldGroup,
    FormSection,
    ListView,
    RadioInput,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    useForm,
} from '@togglecorp/toggle-form';

import ContactFieldGroup from '#components/next/domain/ContactFieldGroup';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import EapMonthYearInput from '#components/next/domain/EapMonthYearInput';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import {
    type GoApiResponse,
    useLazyRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import {
    defaultFormValue,
    type EapRegisterFormFields,
    type EapRegisterRequestBody,
    formSchema,
    isDisasterSubTypeApplicable,
} from './schema';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type EapTypeOption = NonNullable<GlobalEnumsResponse['eap_eap_type']>[number];

// NOTE: "Not Sure" is offered next to the EAP types and clears the type
const EAP_TYPE_NOT_SURE = 'not-sure';
interface EapTypeRadioOption {
    key: EapTypeOption['key'] | typeof EAP_TYPE_NOT_SURE;
    value: string;
}

function eapTypeKeySelector(option: EapTypeRadioOption) {
    return option.key;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();
    const { navigate } = useRouting();

    const {
        value,
        setFieldValue,
        error: formError,
        setError,
        validate,
    } = useForm(formSchema, { value: defaultFormValue });

    const { eap_eap_type: eapFormOptions } = useGlobalEnums();

    const error = getErrorObject(formError);

    const [
        showEapRegistrationSuccessDialog,
        setShowEapRegistrationSuccessDialog,
    ] = useState(false);

    const {
        pending: eapRegistrationPending,
        trigger: triggerEapRegistration,
    } = useLazyRequest({
        method: 'POST',
        url: '/api/v2/eap-registration/',
        body: (body: EapRegisterRequestBody) => body,
        onSuccess: () => {
            const message = strings.registrationSuccess;
            alert.show(
                message,
                { variant: 'success' },
            );
            setShowEapRegistrationSuccessDialog(true);
        },
        onFailure: (err) => {
            const {
                value: {
                    formErrors,
                },
            } = err;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.registrationFailure,
                { variant: 'danger' },
            );
        },
    });

    const eapTypeOptions = useMemo<EapTypeRadioOption[]>(
        () => ([
            ...(eapFormOptions ?? []),
            { key: EAP_TYPE_NOT_SURE, value: strings.notSure },
        ]),
        [eapFormOptions, strings],
    );

    const handleEapTypeChange = useCallback(
        (newValue: EapTypeRadioOption['key']) => {
            setFieldValue(newValue === EAP_TYPE_NOT_SURE ? undefined : newValue, 'eap_type');
        },
        [setFieldValue],
    );

    const handleRegisterFormValidation = useCallback(
        (formValues: EapRegisterFormFields) => {
            triggerEapRegistration(formValues as EapRegisterRequestBody);
        },
        [triggerEapRegistration],
    );

    const pageRef = useRef<HTMLDivElement>(null);

    // NOTE: the required fields, and so the first errors, are at the top of the form
    const handleFormError = useCallback(
        () => {
            pageRef.current?.scrollIntoView();
            showValidationErrorAlert();
        },
        [pageRef, showValidationErrorAlert],
    );

    // NOTE: built on click, since the error handler reads the page ref
    const handleSubmitButtonClick = useCallback(
        () => {
            const submit = createSubmitHandler(
                validate,
                setError,
                handleRegisterFormValidation,
                handleFormError,
            );
            submit();
        },
        [validate, setError, handleRegisterFormValidation, handleFormError],
    );

    const handleDisasterTypeChange = useCallback(
        (newValue: number | undefined) => {
            setFieldValue(newValue, 'disaster_type');
            // NOTE: The sub type is specific to the selected disaster type
            setFieldValue(undefined, 'disaster_sub_type');
        },
        [setFieldValue],
    );

    const handleNationalSocietyInputChange = useCallback(
        (newValue: number | undefined) => {
            setFieldValue(newValue, 'national_society');
            setFieldValue(newValue, 'country');
        },
        [setFieldValue],
    );

    const handleRegistrationSuccessDialogClose = useCallback(
        () => {
            setShowEapRegistrationSuccessDialog(false);
            navigate('accountMyFormsEap');
        },
        [setShowEapRegistrationSuccessDialog, navigate],
    );

    const disabled = eapRegistrationPending;

    return (
        <Page
            elementRef={pageRef}
            heading={strings.registrationHeading}
            description={resolveToComponent(
                strings.registrationDescription,
                {
                    link: (
                        <Link
                            href="mailto:DREF.anticipatorypillar@ifrc.org"
                            variant="underline"
                        >
                            {strings.registrationLink}
                        </Link>
                    ),
                },
            )}
            actions={(
                <Link
                    to="accountMyFormsEap"
                    variant="secondary"
                >
                    {strings.cancelButton}
                </Link>
            )}
            variant="form"
            disabled={disabled}
        >
            <FormSection heading={strings.applicationDetails}>
                <FieldGroup
                    heading={strings.nationalSociety}
                    description={strings.nationalSocietyDescription}
                    required
                >
                    <NationalSocietySelectInput
                        name="national_society"
                        ariaLabel={strings.nationalSociety}
                        value={value?.national_society}
                        onChange={handleNationalSocietyInputChange}
                        error={getErrorString(error?.national_society)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.country}
                    description={strings.countryDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <CountrySelectInput
                        name="country"
                        ariaLabel={strings.country}
                        value={value?.country}
                        onChange={setFieldValue}
                        error={getErrorString(error?.country)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.disasterType}
                    description={strings.disasterTypeDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <DisasterTypeSelectInput
                        name="disaster_type"
                        ariaLabel={strings.disasterType}
                        value={value?.disaster_type}
                        onChange={handleDisasterTypeChange}
                        error={getErrorString(error?.disaster_type)}
                    />
                    {isDisasterSubTypeApplicable(value?.disaster_type) && (
                        <TextInput
                            name="disaster_sub_type"
                            ariaLabel={strings.disasterSubTypeLabel}
                            placeholder={strings.disasterSubTypePlaceholder}
                            value={value?.disaster_sub_type}
                            onChange={setFieldValue}
                            error={getErrorString(error?.disaster_sub_type)}
                        />
                    )}
                </FieldGroup>
                <FieldGroup
                    heading={strings.type}
                    // TODO: Add link here
                    description={strings.typeDescription}
                    required
                >
                    <RadioInput
                        name="eap_type"
                        ariaLabel={strings.type}
                        value={value?.eap_type ?? EAP_TYPE_NOT_SURE}
                        onChange={handleEapTypeChange}
                        options={eapTypeOptions}
                        keySelector={eapTypeKeySelector}
                        labelSelector={stringValueSelector}
                        error={getErrorString(error?.eap_type)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.submission}
                    description={strings.submissionDescription}
                    required
                    error={getErrorString(error?.expected_submission_time)}
                >
                    <EapMonthYearInput
                        name="expected_submission_time"
                        value={value?.expected_submission_time}
                        onChange={setFieldValue}
                        withNotSure
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.partnersInvolved}
                    description={strings.partnersInvolvedDescription}
                >
                    <NationalSocietySelectInput
                        name="partners"
                        ariaLabel={strings.partnersInvolved}
                        multiple
                        value={value.partners}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partners)}
                    />
                    <Checkbox
                        name="include_rcrc_climate_center"
                        label={strings.rcrcClimateCenter}
                        value={value.include_rcrc_climate_center}
                        onChange={setFieldValue}
                        error={getErrorString(error?.include_rcrc_climate_center)}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection heading={strings.contacts}>
                <ContactFieldGroup
                    heading={strings.nsContact}
                    description={strings.nsContactDescription}
                    namePrefix="national_society_contact"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                    withRequiredNameAndEmail
                    withRequiredTitle
                />
                <ContactFieldGroup
                    heading={strings.ifrcContact}
                    description={strings.ifrcContactDescription}
                    namePrefix="ifrc_contact"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                />
                <ContactFieldGroup
                    heading={strings.focalPoint}
                    description={strings.focalPointDescription}
                    namePrefix="dref_focal_point"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                />
            </FormSection>
            <ListView layoutOptions={{ align: 'center' }}>
                <Button
                    name={undefined}
                    disabled={disabled}
                    onClick={handleSubmitButtonClick}
                >
                    {strings.submitButton}
                </Button>
            </ListView>
            {showEapRegistrationSuccessDialog && (
                <Dialog
                    size="sm"
                    heading={strings.successModalHeading}
                    onClose={handleRegistrationSuccessDialogClose}
                    footerActions={(
                        <Button
                            name={undefined}
                            variant="primary"
                            onClick={handleRegistrationSuccessDialogClose}
                        >
                            {strings.closeButtonLabel}
                        </Button>
                    )}
                >
                    <Description>{strings.successModalDescription}</Description>
                </Dialog>
            )}
        </Page>
    );
}

Component.displayName = 'EapRegistration';
