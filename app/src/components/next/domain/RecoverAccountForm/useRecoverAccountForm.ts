import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createSubmitHandler,
    type ObjectSchema,
    requiredStringCondition,
    useForm,
} from '@togglecorp/toggle-form';

import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import useAlert from '#hooks/useAlert';
import { useLazyRequest } from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import i18n from './i18n.json';

interface RecoverAccountFormFields {
    email?: string;
}

const defaultFormValue: RecoverAccountFormFields = {};

type FormSchema = ObjectSchema<RecoverAccountFormFields>;
type FormSchemaFields = ReturnType<FormSchema['fields']>;

const formSchema: FormSchema = {
    fields: (): FormSchemaFields => ({
        email: {
            required: true,
            requiredValidation: requiredStringCondition,
            // FIXME: no email condition, as usernames may also be supported
        },
    }),
};

interface Props {
    onSuccess?: () => void;
}

/** The state of an account recovery form; the request emails a link to set a new password */
function useRecoverAccountForm(props: Props) {
    const { onSuccess } = props;

    const strings = useTranslation(i18n);
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();

    const {
        value,
        error,
        setFieldValue,
        setError,
        validate,
    } = useForm(formSchema, { value: defaultFormValue });

    const {
        trigger: requestPasswordRecovery,
        pending,
    } = useLazyRequest({
        method: 'POST',
        url: '/recover_password',
        body: (body: RecoverAccountFormFields) => body,
        onSuccess: () => {
            alert.show(
                strings.recoverAccountFormSuccessMessageTitle,
                {
                    description: strings.recoverAccountFormSuccessMessageDescription,
                    variant: 'success',
                },
            );

            onSuccess?.();
        },
        onFailure: (err) => {
            const {
                value: {
                    formErrors,
                },
            } = err;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.recoverAccountFormFailureMessageTitle,
                { variant: 'danger' },
            );
        },
    });

    const handleFormSubmit = createSubmitHandler(
        validate,
        setError,
        requestPasswordRecovery,
        showValidationErrorAlert,
    );

    return {
        value,
        error,
        setFieldValue,
        pending,
        handleFormSubmit,
    };
}

export default useRecoverAccountForm;
