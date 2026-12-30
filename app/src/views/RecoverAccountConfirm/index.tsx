import {
    useCallback,
    useContext,
} from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
    PasswordInput,
} from '@ifrc-go/ui/next';
import { isTruthyString } from '@togglecorp/fujs';
import {
    addCondition,
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    type ObjectSchema,
    requiredStringCondition,
    undefinedValue,
    useForm,
} from '@togglecorp/toggle-form';

import AccountFormContainer from '#components/next/domain/AccountFormContainer';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import Page from '#components/next/Page';
import UserContext from '#contexts/user';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import {
    type GoApiBody,
    useLazyRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

interface FormFields {
    new_password?: string;
    confirmPassword?: string;
}

const defaultFormValue: FormFields = {
};

type ChangeRecoverPasswordRequestBody = GoApiBody<'/change_recover_password', 'POST'>;
type FormSchema = ObjectSchema<FormFields>;
type FormSchemaFields = ReturnType<FormSchema['fields']>;

function getPasswordMatchCondition(referenceVal: string | undefined) {
    function passwordMatchCondition(val: string | undefined) {
        if (isTruthyString(val) && isTruthyString(referenceVal) && val !== referenceVal) {
            return 'Passwords do not match';
        }
        return undefined;
    }

    return passwordMatchCondition;
}

const formSchema: FormSchema = {
    fields: (value): FormSchemaFields => {
        let baseSchema = {
            new_password: {
                required: true,
                requiredValidation: requiredStringCondition,
            },
        };
        baseSchema = addCondition(
            baseSchema,
            value,
            ['new_password'],
            ['confirmPassword'],
            (val) => ({
                confirmPassword: {
                    required: true,
                    requiredValidation: requiredStringCondition,
                    forceValue: undefinedValue,
                    validations: [getPasswordMatchCondition(val?.new_password)],
                },
            }),
        );

        return baseSchema;
    },
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { username, token } = useParams<{ username: string, token: string }>();
    const strings = useTranslation(i18n);
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();
    const { navigate } = useRouting();
    const { removeUserAuth } = useContext(UserContext);
    const {
        value: formValue,
        error: formError,
        setFieldValue,
        setError,
        validate,
    } = useForm(formSchema, { value: defaultFormValue });

    const {
        trigger: requestPasswordRecovery,
        pending,
    } = useLazyRequest({
        method: 'POST',
        url: '/change_recover_password',
        body: (body: ChangeRecoverPasswordRequestBody) => body,
        onSuccess: () => {
            // NOTE: recovery can be started while logged in, and the old
            // session survives the reset, so it is dropped here to keep the
            // login route reachable
            removeUserAuth();
            navigate('login');
            alert.show(
                strings.successfulMessageTitle,
                {
                    description: strings.successfulMessageDescription,
                    variant: 'success',
                },
            );
        },
        onFailure: (error) => {
            const {
                value: {
                    formErrors,
                },
            } = error;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.failureMessageTitle,
                { variant: 'danger' },
            );
        },
    });

    const handleChangePassword = useCallback(
        (formValues: FormFields) => {
            requestPasswordRecovery({
                new_password: formValues.new_password,
                token,
                username,
            } as ChangeRecoverPasswordRequestBody);
        },
        [requestPasswordRecovery, token, username],
    );

    const handleFormSubmit = createSubmitHandler(
        validate,
        setError,
        handleChangePassword,
        showValidationErrorAlert,
    );

    const fieldError = getErrorObject(formError);

    return (
        <Page
            title={strings.pageTitle}
            heading={strings.pageHeading}
            disabled={pending}
        >
            <form onSubmit={handleFormSubmit}>
                <AccountFormContainer>
                    <FormErrorAlert error={formError} />
                    <ListView
                        layout="block"
                        spacing="lg"
                    >
                        <PasswordInput
                            name="new_password"
                            label={strings.newPassword}
                            value={formValue.new_password}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.new_password)}
                            required
                            autoFocus
                        />
                        <PasswordInput
                            name="confirmPassword"
                            label={strings.confirmPassword}
                            value={formValue.confirmPassword}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.confirmPassword)}
                            required
                        />
                    </ListView>
                    <ListView layoutOptions={{ align: 'center' }}>
                        <Button
                            name={undefined}
                            type="submit"
                        >
                            {strings.submitButtonLabel}
                        </Button>
                    </ListView>
                </AccountFormContainer>
            </form>
        </Page>
    );
}

Component.displayName = 'RecoverAccountConfirm';
