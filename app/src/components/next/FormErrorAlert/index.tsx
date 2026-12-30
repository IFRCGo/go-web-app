import { Alert } from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';
import { getErrorString } from '@togglecorp/toggle-form';

interface Props {
    /** The form's whole error, as useForm returns it */
    error: Parameters<typeof getErrorString>[0];
}

/**
 * The form's own error from the server, which belongs to no field. Errors in
 * the fields are shown beside them, with a pop-up from useValidationErrorAlert.
 */
function FormErrorAlert(props: Props) {
    const { error } = props;

    const message = getErrorString(error);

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
