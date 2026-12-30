import {
    useCallback,
    useContext,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Alert,
    Button,
    Dialog,
    SelectInput,
    TextInput,
} from '@ifrc-go/ui/next';
import { stringValueSelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
} from '@togglecorp/fujs';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    type ObjectSchema,
    type PartialForm,
    requiredStringCondition,
    useForm,
    useFormObject,
} from '@togglecorp/toggle-form';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import DomainContext from '#contexts/domain';
import UserContext from '#contexts/user';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useNationalSociety, { type NationalSociety } from '#hooks/domain/useNationalSociety';
import useAlert from '#hooks/useAlert';
import {
    type GoApiBody,
    type GoApiResponse,
    useLazyRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

type UserMeResponse = GoApiResponse<'/api/v2/user/me/'>;
type AccountRequestBody = GoApiBody<'/api/v2/user/{id}/', 'PATCH'>;
type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type OrganizationTypeOption = {
    key: NonNullable<GlobalEnumsResponse['api_profile_org_types']>[number]['key'];
    value: string;
}

const organizationTypeKeySelector = (item: OrganizationTypeOption) => item.key;
const nsLabelSelector = (item: NationalSociety) => item.society_name;

type PartialFormFields = PartialForm<AccountRequestBody>;

type FormSchema = ObjectSchema<PartialFormFields>;
type FormSchemaFields = ReturnType<FormSchema['fields']>

type ProfileSchema = ObjectSchema<PartialFormFields['profile']>;
type ProfileSchemaFields = ReturnType<ProfileSchema['fields']>

const formSchema: FormSchema = {
    fields: (): FormSchemaFields => ({
        first_name: {
            required: true,
            requiredValidation: requiredStringCondition,
        },
        last_name: {
            required: true,
            requiredValidation: requiredStringCondition,
        },
        profile: {
            fields: (): ProfileSchemaFields => ({
                org: {
                    // FIXME: Server does not accept null as empty value
                    defaultValue: '',
                },
                org_type: {
                    // FIXME: Server does not accept null as empty value
                    defaultValue: '' as never,
                },
                country: {},
                city: {},
                department: {},
                position: {},
                phone_number: {},
            }),
        },
    }),
};

// FIXME: move this to utils
function clearEmptyString<T extends string>(value: T | null | undefined) {
    if (isFalsyString(value)) {
        return undefined;
    }
    return value;
}

interface Props {
    userDetails: UserMeResponse | undefined;
    onClose: () => void;
}

function EditAccountInfo(props: Props) {
    const {
        userDetails,
        onClose,
    } = props;

    const defaultFormValue = useMemo<PartialFormFields>(
        () => ({
            first_name: userDetails?.first_name,
            last_name: userDetails?.last_name,
            profile: {
                country: userDetails?.profile?.country,
                city: userDetails?.profile?.city,
                // FIXME: The server sends empty string as org_type
                org_type: clearEmptyString(userDetails?.profile?.org_type),
                // FIXME: The server sends empty string as org
                org: clearEmptyString(userDetails?.profile?.org),
                department: userDetails?.profile?.department,
                phone_number: userDetails?.profile?.phone_number,
                position: userDetails?.profile.position,
            },
        }),
        [userDetails],
    );

    const strings = useTranslation(i18n);
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();
    const { userAuth } = useContext(UserContext);
    const { invalidate } = useContext(DomainContext);
    const { api_profile_org_types: organizationTypeOptions } = useGlobalEnums();

    const {
        value: formValue,
        error: formError,
        setFieldValue,
        setError,
        validate,
    } = useForm(formSchema, { value: defaultFormValue });

    const setProfileFieldValue = useFormObject<'profile', NonNullable<PartialFormFields['profile']>>(
        'profile' as const,
        setFieldValue,
        {},
    );

    const {
        pending: updateAccountPending,
        trigger: updateAccountInfo,
    } = useLazyRequest({
        method: 'PATCH',
        url: '/api/v2/user/{id}/',
        pathVariables: userAuth && isDefined(userAuth.id)
            ? { id: userAuth.id }
            : undefined,
        body: (body: AccountRequestBody) => body,
        onSuccess: () => {
            alert.show(
                strings.editAccountSuccessfulMessage,
                { variant: 'success' },
            );
            invalidate('user-me');
            onClose();
        },
        onFailure: (error) => {
            const {
                value: {
                    formErrors,
                },
            } = error;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.editAccountFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const nationalSocietyOptions = useNationalSociety();

    const handleOrganizationTypeChange = useCallback(
        (val: OrganizationTypeOption['key'] | undefined) => {
            setProfileFieldValue(val, 'org_type');
            if (val === 'NTLS') {
                setProfileFieldValue(undefined, 'org');
            }
        },
        [setProfileFieldValue],
    );

    const handleFormSubmit = createSubmitHandler(
        validate,
        setError,
        (formValues: PartialFormFields) => {
            updateAccountInfo(formValues as AccountRequestBody);
        },
        showValidationErrorAlert,
    );

    const fieldError = getErrorObject(formError);
    const profileError = getErrorObject(fieldError?.profile);

    const profileErrorMessage = getErrorString(fieldError?.profile);

    const isNationalSociety = formValue.profile?.org_type === 'NTLS';

    return (
        <Dialog
            heading={strings.editUserProfileHeading}
            onClose={onClose}
            withoutCloseOnEscape
            footerActions={(
                <>
                    <Button
                        name={undefined}
                        onClick={onClose}
                    >
                        {strings.editProfileCancelButtonLabel}
                    </Button>
                    <Button
                        name={undefined}
                        onClick={handleFormSubmit}
                        disabled={updateAccountPending}
                        variant="primary"
                    >
                        {strings.editProfileConfirmButtonLabel}
                    </Button>
                </>
            )}
        >
            <FormErrorAlert error={formError} />
            {isDefined(profileErrorMessage) && (
                <Alert
                    name="edit-profile-profile-error"
                    status="negative"
                    heading={profileErrorMessage}
                    withoutCloseButton
                />
            )}
            <TextInput
                name="first_name"
                label={strings.firstNameInputLabel}
                value={formValue.first_name}
                onChange={setFieldValue}
                error={getErrorString(fieldError?.first_name)}
                disabled={updateAccountPending}
                required
                autoFocus
            />
            <TextInput
                name="last_name"
                label={strings.lastNameInputLabel}
                value={formValue.last_name}
                onChange={setFieldValue}
                error={getErrorString(fieldError?.last_name)}
                disabled={updateAccountPending}
                required
            />
            <CountrySelectInput
                name="country"
                label={strings.countryInputLabel}
                value={formValue.profile?.country}
                onChange={setProfileFieldValue}
                error={getErrorString(profileError?.country)}
                disabled={updateAccountPending}
            />
            <TextInput
                name="city"
                label={strings.cityInputLabel}
                value={formValue.profile?.city}
                onChange={setProfileFieldValue}
                error={getErrorString(profileError?.city)}
                disabled={updateAccountPending}
            />
            <SelectInput
                name="org_type"
                label={strings.organizationTypeInputLabel}
                value={formValue.profile?.org_type}
                onChange={handleOrganizationTypeChange}
                keySelector={organizationTypeKeySelector}
                labelSelector={stringValueSelector}
                options={organizationTypeOptions}
                error={getErrorString(profileError?.org_type)}
                disabled={updateAccountPending}
            />
            {isNationalSociety ? (
                <SelectInput
                    name="org"
                    label={strings.organizationNameInputLabel}
                    value={formValue.profile?.org}
                    onChange={setProfileFieldValue}
                    keySelector={nsLabelSelector}
                    labelSelector={nsLabelSelector}
                    options={nationalSocietyOptions}
                    error={getErrorString(profileError?.org)}
                    disabled={updateAccountPending}
                />
            ) : (
                <TextInput
                    name="org"
                    label={strings.organizationNameInputLabel}
                    value={formValue.profile?.org}
                    onChange={setProfileFieldValue}
                    error={getErrorString(profileError?.org)}
                    disabled={updateAccountPending}
                />
            )}
            <TextInput
                name="department"
                label={strings.departmentInputLabel}
                value={formValue.profile?.department}
                onChange={setProfileFieldValue}
                error={getErrorString(profileError?.department)}
                disabled={updateAccountPending}
            />
            <TextInput
                name="phone_number"
                label={strings.phoneNumberInputLabel}
                value={formValue.profile?.phone_number}
                onChange={setProfileFieldValue}
                error={getErrorString(profileError?.phone_number)}
                disabled={updateAccountPending}
            />
            <TextInput
                name="position"
                label={strings.positionInputLabel}
                value={formValue.profile?.position}
                onChange={setProfileFieldValue}
                error={getErrorString(profileError?.position)}
                disabled={updateAccountPending}
            />
        </Dialog>
    );
}

export default EditAccountInfo;
