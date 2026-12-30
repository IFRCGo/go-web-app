import {
    useContext,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
    PasswordInput,
    TextInput,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    type ObjectSchema,
    requiredStringCondition,
    useForm,
} from '@togglecorp/toggle-form';

import AccountFormContainer from '#components/next/domain/AccountFormContainer';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import UserContext from '#contexts/user';
import useAlert from '#hooks/useAlert';
import { getUserName } from '#utils/domain/user';
import { useLazyRequest } from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

interface ResponseFields {
    expires: string;
    first: string | null;
    id: number;
    last: string | null;
    token: string;
    username: string;
}

interface FormFields {
    username?: string;
    password?: string;
}
type FormSchema = ObjectSchema<FormFields>;
type FormSchemaFields = ReturnType<FormSchema['fields']>;

const defaultFormValue: FormFields = {
};

const formSchema: FormSchema = {
    fields: (): FormSchemaFields => ({
        username: {
            required: true,
            requiredValidation: requiredStringCondition,
        },
        password: {
            required: true,
            requiredValidation: requiredStringCondition,
        },
    }),
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { setUserAuth: setUser } = useContext(UserContext);

    const {
        value: formValue,
        error: formError,
        setFieldValue,
        setError,
        validate,
    } = useForm(formSchema, { value: defaultFormValue });

    const alert = useAlert();

    const showValidationErrorAlert = useValidationErrorAlert();

    const {
        trigger: login,
        pending: loginPending,
    } = useLazyRequest({
        method: 'POST',
        url: '/get_auth_token',
        body: (body: FormFields) => body,
        onSuccess: (responseUnsafe) => {
            // FIXME: fix typing in server (low priority)
            const response = responseUnsafe as ResponseFields;
            setUser({
                id: response.id,
                username: response.username,
                firstName: response.first ?? undefined,
                lastName: response.last ?? undefined,
                displayName: getUserName({
                    first_name: response.first,
                    last_name: response.last,
                    username: response.username,
                }),
                token: response.token,
                expires: response.expires,
            });
        },
        onFailure: (error) => {
            const {
                value: {
                    formErrors,
                },
            } = error;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.loginFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const handleFormSubmit = useMemo(
        () => createSubmitHandler(
            validate,
            setError,
            login,
            showValidationErrorAlert,
        ),
        [validate, setError, login, showValidationErrorAlert],
    );

    const fieldError = getErrorObject(formError);

    const signupInfo = resolveToComponent(
        strings.loginDontHaveAccount,
        {
            signUpLink: (
                <Link
                    to="register"
                    variant="underline"
                >
                    {strings.loginSignUp}
                </Link>
            ),
        },
    );

    return (
        <Page
            title={strings.loginTitle}
            heading={strings.loginHeader}
            description={strings.loginSubHeader}
            disabled={loginPending}
        >
            <form onSubmit={handleFormSubmit}>
                <AccountFormContainer pending={loginPending}>
                    <FormErrorAlert error={formError} />
                    <ListView
                        layout="block"
                        spacing="lg"
                    >
                        <TextInput
                            name="username"
                            label={strings.loginEmailUsername}
                            value={formValue.username}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.username)}
                            required
                            autoFocus
                        />
                        <PasswordInput
                            name="password"
                            label={strings.loginPassword}
                            value={formValue.password}
                            onChange={setFieldValue}
                            error={getErrorString(fieldError?.password)}
                            required
                        />
                    </ListView>
                    <ListView layout="block">
                        <Link
                            to="recoverAccount"
                            variant="underline"
                        >
                            {strings.loginForgotUserPass}
                        </Link>
                        <Link
                            to="resendValidationEmail"
                            variant="underline"
                        >
                            {strings.loginResendValidation}
                        </Link>
                    </ListView>
                    <ListView
                        layout="block"
                        layoutOptions={{ align: 'center' }}
                    >
                        <Button
                            name={undefined}
                            type="submit"
                        >
                            {strings.loginButton}
                        </Button>
                        <div>
                            {signupInfo}
                        </div>
                    </ListView>
                </AccountFormContainer>
            </form>
        </Page>
    );
}

Component.displayName = 'Login';
