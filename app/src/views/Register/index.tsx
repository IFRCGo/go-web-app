import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    ListView,
    PasswordInput,
    SelectInput,
    TextArea,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    isWhitelistedEmail,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isTruthyString,
    isValidEmail,
} from '@togglecorp/fujs';
import {
    addCondition,
    createSubmitHandler,
    emailCondition,
    getErrorObject,
    getErrorString,
    type ObjectSchema,
    type PartialForm,
    requiredStringCondition,
    undefinedValue,
    useForm,
} from '@togglecorp/toggle-form';

import AccountFormContainer from '#components/next/domain/AccountFormContainer';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import WikiLink from '#components/next/WikiLink';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useNationalSociety, { type NationalSociety } from '#hooks/domain/useNationalSociety';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import { ORGANIZATION_TYPE_OTHER } from '#utils/constants';
import {
    type GoApiBody,
    type GoApiResponse,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

type RegisterRequestBody = GoApiBody<'/register', 'POST'>;
type WhiteListResponse = GoApiResponse<'/api/v2/domainwhitelist/'>;
type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type OrganizationTypeOption = NonNullable<GlobalEnumsResponse['api_profile_org_types']>[number];

const nsLabelSelector = (item: NationalSociety) => item.society_name;
const keySelector = (item: OrganizationTypeOption) => item.key;
const labelSelector = (item: OrganizationTypeOption) => item.value;

function getPasswordMatchCondition(referenceVal: string | undefined) {
    function passwordMatchCondition(val: string | undefined) {
        if (isTruthyString(val) && isTruthyString(referenceVal) && val !== referenceVal) {
            return 'Passwords do not match';
        }
        return undefined;
    }

    return passwordMatchCondition;
}

type FormFields = PartialForm<RegisterRequestBody & { confirm_password: string }>;

const defaultFormValue: FormFields = {};

function isJustificationNeeded(
    value: Pick<FormFields, 'email' | 'organization_type'> | null | undefined,
    whitelistedDomains: WhiteListResponse['results'] | undefined,
) {
    return (
        isTruthyString(value?.email)
        && isValidEmail(value.email)
        && value.organization_type !== ORGANIZATION_TYPE_OTHER
        && isDefined(whitelistedDomains)
        && !isWhitelistedEmail(value.email, whitelistedDomains)
    );
}

type FormSchema = ObjectSchema<FormFields, FormFields, { whitelistedDomains: WhiteListResponse['results'] | undefined }>;
type FormSchemaFields = ReturnType<FormSchema['fields']>

const formSchema: FormSchema = {
    fields: (value, _, context): FormSchemaFields => {
        let fields: FormSchemaFields = {
            first_name: {
                required: true,
                requiredValidation: requiredStringCondition,
            },
            last_name: {
                required: true,
                requiredValidation: requiredStringCondition,
            },
            email: {
                required: true,
                requiredValidation: requiredStringCondition,
                validations: [emailCondition],
            },
            password: {
                required: true,
                requiredValidation: requiredStringCondition,
            },
            organization: {
                required: true,
                requiredValidation: requiredStringCondition,
            },
            organization_type: {
                required: true,
            },
            country: {
                required: true,
            },
            city: {
                required: true,
                requiredValidation: requiredStringCondition,
            },
            department: {
                // FIXME: server does not support null
                defaultValue: undefinedValue,
            },
            position: {
                // FIXME: server does not support null
                defaultValue: undefinedValue,
            },
            phone_number: {
                // FIXME: server does not support null
                defaultValue: undefinedValue,
            },
        };

        fields = addCondition(
            fields,
            value,
            ['password'],
            ['confirm_password'],
            (val) => ({
                confirm_password: {
                    required: true,
                    requiredValidation: requiredStringCondition,
                    forceValue: undefinedValue,
                    validations: [getPasswordMatchCondition(val?.password)],
                },
            }),
        );

        fields = addCondition(
            fields,
            value,
            ['email', 'organization_type'],
            ['justification'],
            (safeValue) => {
                const justificationNeeded = isJustificationNeeded(
                    safeValue,
                    context.whitelistedDomains,
                );

                return !justificationNeeded
                    ? {
                        justification: {
                            forceValue: undefinedValue,
                        },
                    }
                    : {
                        justification: {
                            required: true,
                            requiredValidation: requiredStringCondition,
                        },
                    };
            },
        );
        return fields;
    },
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { api_profile_org_types: organizationTypes } = useGlobalEnums();

    const alert = useAlert();

    const showValidationErrorAlert = useValidationErrorAlert();
    const { navigate } = useRouting();

    const {
        response: whiteListDomainResponse,
        pending: whiteListDomainPending,
    } = useRequest({
        url: '/api/v2/domainwhitelist/',
        query: { limit: 9999 },
    });

    const whitelistedDomains = whiteListDomainResponse?.results;

    const {
        value: formValue,
        error: formError,
        setFieldValue,
        setError,
        validate,
    } = useForm(
        formSchema,
        { value: defaultFormValue },
        { whitelistedDomains },
    );

    const {
        pending: registerPending,
        trigger: register,
    } = useLazyRequest({
        method: 'POST',
        url: '/register',
        body: (body: RegisterRequestBody) => body,
        onSuccess: () => {
            const message = strings.registrationSuccess;
            alert.show(
                message,
                { variant: 'success' },
            );
            navigate('login');
        },
        onFailure: (error) => {
            const {
                value: {
                    formErrors,
                },
            } = error;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.registrationFailure,
                { variant: 'danger' },
            );
        },
    });

    const handleRegister = useCallback(
        (formValues: FormFields) => {
            register(formValues as RegisterRequestBody);
        },
        [register],
    );

    const handleOrganizationTypeChange = useCallback(
        (val: string | undefined) => {
            setFieldValue(val, 'organization_type');
            if (val === 'NTLS') {
                setFieldValue(undefined, 'organization');
            }
        },
        [setFieldValue],
    );

    const handleFormSubmit = createSubmitHandler(
        validate,
        setError,
        handleRegister,
        showValidationErrorAlert,
    );

    const fieldError = getErrorObject(formError);

    const isNationalSociety = formValue.organization_type === 'NTLS';

    const nationalSocietyOptions = useNationalSociety();

    const justificationNeeded = isJustificationNeeded(formValue, whitelistedDomains);

    const loginInfo = resolveToComponent(
        strings.registerAccountPresent,
        {
            loginLink: (
                <Link
                    to="login"
                    variant="underline"
                >
                    {strings.registerLogin}
                </Link>
            ),
        },
    );

    const pending = whiteListDomainPending || registerPending;

    return (
        <Page
            title={strings.registerTitle}
            heading={strings.registerHeader}
            description={strings.registerSubHeader}
            actions={(
                <WikiLink
                    pathName="user_guide/account"
                />
            )}
            disabled={pending}
        >
            <AccountFormContainer>
                <FormErrorAlert error={formError} />
                <ListView layout="block">
                    <ListView
                        layout="grid"
                        layoutOptions={{ minColumnSize: 'md' }}
                    >
                        <TextInput
                            name="first_name"
                            label={strings.registerFirstName}
                            value={formValue.first_name}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.first_name)}
                            required
                            autoFocus
                        />
                        <TextInput
                            name="last_name"
                            label={strings.registerLastName}
                            value={formValue.last_name}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.last_name)}
                            required
                        />
                    </ListView>
                    <TextInput
                        name="email"
                        label={strings.registerEmail}
                        value={formValue.email}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.email)}
                        required
                    />
                    <ListView
                        layout="grid"
                        layoutOptions={{ minColumnSize: 'md' }}
                    >
                        <PasswordInput
                            name="password"
                            label={strings.registerPassword}
                            value={formValue.password}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.password)}
                            required
                        />
                        <PasswordInput
                            name="confirm_password"
                            label={strings.registerConfirmPassword}
                            value={formValue.confirm_password}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.confirm_password)}
                            required
                        />
                    </ListView>
                </ListView>
                <ListView
                    layout="grid"
                    layoutOptions={{ minColumnSize: 'md' }}
                >
                    <CountrySelectInput
                        label={strings.registerCountry}
                        name="country"
                        value={formValue.country}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.country)}
                        required
                    />
                    <TextInput
                        name="city"
                        label={strings.registerCity}
                        value={formValue.city}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.city)}
                        required
                    />
                    <SelectInput
                        label={strings.registerOrganizationType}
                        name="organization_type"
                        value={formValue.organization_type}
                        onChange={handleOrganizationTypeChange}
                        keySelector={keySelector}
                        labelSelector={labelSelector}
                        options={organizationTypes}
                        error={getErrorString(fieldError?.organization_type)}
                        required
                    />
                    {isNationalSociety ? (
                        <SelectInput
                            label={strings.registerOrganizationName}
                            name="organization"
                            options={nationalSocietyOptions}
                            keySelector={nsLabelSelector}
                            labelSelector={nsLabelSelector}
                            value={formValue.organization}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.organization)}
                            required
                        />
                    ) : (
                        <TextInput
                            name="organization"
                            label={strings.registerOrganizationName}
                            value={formValue.organization}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.organization)}
                            required
                        />
                    )}
                    <TextInput
                        name="department"
                        label={strings.registerDepartment}
                        value={formValue.department}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.department)}
                    />
                    <TextInput
                        name="position"
                        label={strings.registerPosition}
                        value={formValue.position}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.position)}
                    />
                    <TextInput
                        name="phone_number"
                        label={strings.registerPhoneNumber}
                        value={formValue.phone_number}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.phone_number)}
                    />
                </ListView>
                {justificationNeeded && (
                    <ListView layout="block">
                        <Description variant="light">
                            {strings.registerJustify}
                        </Description>
                        <TextArea
                            name="justification"
                            label={strings.registerJustification}
                            value={formValue.justification}
                            error={getErrorString(fieldError?.justification)}
                            onChange={setFieldValue}
                            rows={5}
                            required
                        />
                    </ListView>
                )}
                <ListView
                    layout="block"
                    layoutOptions={{ align: 'center' }}
                >
                    <Button
                        name={undefined}
                        onClick={handleFormSubmit}
                        disabled={pending}
                    >
                        {justificationNeeded
                            ? strings.requestAccess
                            : strings.registerSubmit}
                    </Button>
                    <div>
                        {loginInfo}
                    </div>
                </ListView>
            </AccountFormContainer>
        </Page>
    );
}

Component.displayName = 'Register';
