import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
    TextInput,
} from '@ifrc-go/ui/next';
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
import Page from '#components/next/Page';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import { useLazyRequest } from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

interface FormFields {
    username?: string;
}

const defaultFormValue: FormFields = {
};

type FormSchema = ObjectSchema<FormFields>;
type FormSchemaFields = ReturnType<FormSchema['fields']>

const formSchema: FormSchema = {
    fields: (): FormSchemaFields => ({
        username: {
            required: true,
            requiredValidation: requiredStringCondition,
        },
    }),
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();
    const { navigate } = useRouting();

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
        url: '/resend_validation',
        body: (body: FormFields) => body,
        onSuccess: () => {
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

    const handleFormSubmit = useMemo(
        () => createSubmitHandler(
            validate,
            setError,
            requestPasswordRecovery,
            showValidationErrorAlert,
        ),
        [validate, setError, requestPasswordRecovery, showValidationErrorAlert],
    );

    const fieldError = getErrorObject(formError);

    return (
        <Page
            title={strings.pageTitle}
            heading={strings.pageHeading}
            disabled={pending}
        >
            <form onSubmit={handleFormSubmit}>
                <AccountFormContainer description={strings.pageDescription}>
                    <FormErrorAlert error={formError} />
                    <TextInput
                        name="username"
                        label={strings.emailInputLabel}
                        value={formValue.username}
                        onChange={setFieldValue}
                        error={getErrorString(fieldError?.username)}
                        required
                        autoFocus
                    />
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

Component.displayName = 'ResendValidationEmail';
