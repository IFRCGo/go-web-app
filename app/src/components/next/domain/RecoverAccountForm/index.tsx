import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import FormErrorAlert from '#components/next/FormErrorAlert';

import type useRecoverAccountForm from './useRecoverAccountForm';

import i18n from './i18n.json';

type RecoverAccountFormState = ReturnType<typeof useRecoverAccountForm>;

interface Props {
    value: RecoverAccountFormState['value'];
    error: RecoverAccountFormState['error'];
    setFieldValue: RecoverAccountFormState['setFieldValue'];
    disabled?: boolean;
}

/**
 * The inputs of an account recovery: the email to send the link to. The
 * state and the submit handler come from useRecoverAccountForm.
 */
function RecoverAccountForm(props: Props) {
    const {
        value,
        error,
        setFieldValue,
        disabled,
    } = props;

    const strings = useTranslation(i18n);

    const fieldError = getErrorObject(error);

    return (
        <ListView layout="block">
            <FormErrorAlert error={error} />
            <TextInput
                name="email"
                label={strings.recoverAccountFormEmailInputLabel}
                value={value.email}
                onChange={setFieldValue}
                error={getErrorString(fieldError?.email)}
                disabled={disabled}
                required
                autoFocus
            />
        </ListView>
    );
}

export default RecoverAccountForm;
