import {
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    Dialog,
    PasswordInput,
    RadioInput,
} from '@ifrc-go/ui/next';
import { isTruthyString } from '@togglecorp/fujs';
import {
    addCondition,
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    type ObjectSchema,
    type PartialForm,
    requiredStringCondition,
    undefinedValue,
    useForm,
} from '@togglecorp/toggle-form';

import RecoverAccountForm from '#components/next/domain/RecoverAccountForm';
import useRecoverAccountForm from '#components/next/domain/RecoverAccountForm/useRecoverAccountForm';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import useAlert from '#hooks/useAlert';
import {
    type GoApiBody,
    useLazyRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

type PasswordChangeRequestBody = GoApiBody<'/change_password', 'POST'>;

type PartialFormValue = PartialForm<PasswordChangeRequestBody & { confirmNewPassword: string }>;
const defaultFormValue: PartialFormValue = {};

type FormSchema = ObjectSchema<PartialFormValue>;
type FormSchemaFields = ReturnType<FormSchema['fields']>;

const CHANGE_METHOD_OLD_PASSWORD = 'oldPassword' as const;
const CHANGE_METHOD_EMAIL_LINK = 'emailLink' as const;

type ChangeMethod = typeof CHANGE_METHOD_OLD_PASSWORD | typeof CHANGE_METHOD_EMAIL_LINK;

interface ChangeMethodOption {
    key: ChangeMethod;
    label: string;
}

const changeMethodKeySelector = (option: ChangeMethodOption) => option.key;
const changeMethodLabelSelector = (option: ChangeMethodOption) => option.label;

interface Props {
    onClose: () => void;
}

function ChangePasswordModal(props: Props) {
    const { onClose } = props;

    const strings = useTranslation(i18n);
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();
    const [changeMethod, setChangeMethod] = useState<ChangeMethod>(CHANGE_METHOD_OLD_PASSWORD);

    const changeMethodOptions = useMemo<ChangeMethodOption[]>(
        () => ([
            {
                key: CHANGE_METHOD_OLD_PASSWORD,
                label: strings.changeMethodOldPasswordLabel,
            },
            {
                key: CHANGE_METHOD_EMAIL_LINK,
                label: strings.changeMethodEmailLinkLabel,
            },
        ]),
        [strings],
    );

    // NOTE: the recovery email is the way forward from here, so the password
    // change is abandoned along with the modal
    const {
        value: recoverAccountValue,
        error: recoverAccountError,
        setFieldValue: setRecoverAccountFieldValue,
        pending: recoverAccountPending,
        handleFormSubmit: handleRecoverAccountSubmit,
    } = useRecoverAccountForm({ onSuccess: onClose });

    const formSchema: FormSchema = useMemo(() => {
        function getPasswordMatchCondition(referenceVal: string | undefined) {
            return (val: string | undefined) => {
                if (isTruthyString(val) && isTruthyString(referenceVal) && val !== referenceVal) {
                    return strings.changePasswordDoNotMatch;
                }
                return undefined;
            };
        }

        return {
            fields: (value): FormSchemaFields => {
                let fields: FormSchemaFields = {
                    old_password: {
                        required: true,
                        requiredValidation: requiredStringCondition,
                    },
                    new_password: {
                        required: true,
                        requiredValidation: requiredStringCondition,
                    },
                    confirmNewPassword: {
                        required: true,
                        requiredValidation: requiredStringCondition,
                        forceValue: undefinedValue,
                    },
                };

                fields = addCondition(
                    fields,
                    value,
                    ['new_password'],
                    ['confirmNewPassword'],
                    (val) => ({
                        confirmNewPassword: {
                            required: true,
                            requiredValidation: requiredStringCondition,
                            forceValue: undefinedValue,
                            validations: [getPasswordMatchCondition(val?.new_password)],
                        },
                    }),
                );
                return fields;
            },
        };
    }, [strings.changePasswordDoNotMatch]);

    const {
        value: formValue,
        error: formError,
        setFieldValue,
        setError,
        validate,
    } = useForm(formSchema, { value: defaultFormValue });

    const {
        pending: updatePasswordPending,
        trigger: updatePassword,
    } = useLazyRequest({
        method: 'POST',
        url: '/change_password',
        body: (body: PasswordChangeRequestBody) => body,
        onSuccess: () => {
            alert.show(
                strings.changePasswordSuccessMessage,
                { variant: 'success' },
            );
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
                strings.changePasswordFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const handleSubmitPassword = createSubmitHandler(
        validate,
        setError,
        (formValues: PartialFormValue) => {
            updatePassword(formValues as PasswordChangeRequestBody);
        },
        showValidationErrorAlert,
    );

    const fieldError = getErrorObject(formError);

    const usingEmailLink = changeMethod === CHANGE_METHOD_EMAIL_LINK;

    return (
        <Dialog
            heading={strings.changePasswordModalHeading}
            onClose={onClose}
            withoutCloseOnEscape
            footerActions={(
                <>
                    <Button
                        name={undefined}
                        onClick={onClose}
                    >
                        {strings.changePasswordCancelButtonLabel}
                    </Button>
                    <Button
                        name={undefined}
                        onClick={usingEmailLink ? handleRecoverAccountSubmit : handleSubmitPassword}
                        disabled={usingEmailLink ? recoverAccountPending : updatePasswordPending}
                        variant="primary"
                    >
                        {strings.changePasswordConfirmButtonLabel}
                    </Button>
                </>
            )}
        >
            <RadioInput
                name={undefined}
                label={strings.changeMethodLabel}
                options={changeMethodOptions}
                keySelector={changeMethodKeySelector}
                labelSelector={changeMethodLabelSelector}
                value={changeMethod}
                onChange={setChangeMethod}
            />
            {usingEmailLink ? (
                <>
                    <RecoverAccountForm
                        value={recoverAccountValue}
                        error={recoverAccountError}
                        setFieldValue={setRecoverAccountFieldValue}
                        disabled={recoverAccountPending}
                    />
                    <Description variant="light">
                        {strings.changeMethodEmailLinkDescription}
                    </Description>
                </>
            ) : (
                <>
                    <FormErrorAlert error={formError} />
                    <PasswordInput
                        name="old_password"
                        label={strings.oldPasswordInputLabel}
                        value={formValue.old_password}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.old_password)}
                        disabled={updatePasswordPending}
                        required
                        autoFocus
                    />
                    <PasswordInput
                        name="new_password"
                        label={strings.newPasswordInputLabel}
                        value={formValue.new_password}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.new_password)}
                        disabled={updatePasswordPending}
                        autoComplete="new-password"
                        required
                    />
                    <PasswordInput
                        name="confirmNewPassword"
                        label={strings.confirmNewPasswordInputLabel}
                        value={formValue.confirmNewPassword}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.confirmNewPassword)}
                        disabled={updatePasswordPending}
                        autoComplete="new-password"
                        required
                    />
                </>
            )}
        </Dialog>
    );
}

export default ChangePasswordModal;
