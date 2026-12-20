import { useTranslation } from '@ifrc-go/ui/hooks';
import { Alert } from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';
import {
    analyzeErrors,
    getErrorString,
} from '@togglecorp/toggle-form';

import i18n from './i18n.json';

interface Props {
    /** The form's whole error, as useForm returns it */
    error: Parameters<typeof getErrorString>[0];
}

/**
 * The form's own error from the server, or a prompt to fix the fields when
 * only they have errors
 */
function FormErrorAlert(props: Props) {
    const { error } = props;
    const strings = useTranslation(i18n);

    const message = getErrorString(error)
        ?? (analyzeErrors(error) ? strings.formErrorAlertFallbackMessage : undefined);

    if (isNotDefined(message)) {
        return null;
    }

    return (
        <Alert
            name="form-error"
            status="negative"
            heading={message}
            withoutCloseButton
        />
    );
}

export default FormErrorAlert;
