import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Message,
    Text,
} from '@ifrc-go/ui/next';

import i18n from './i18n.json';

interface Props {
    /** Defaults to "Failed to load the data!" */
    heading?: React.ReactNode;
    /** The reason, usually the server's message */
    description: React.ReactNode;
    /** Defaults to a hint to check the id and the permission */
    helpText?: React.ReactNode;
}

/** Says that the record a form edits could not be loaded */
function FormFailedToLoadMessage(props: Props) {
    const strings = useTranslation(i18n);

    const {
        heading = strings.formFailedToLoadMessageHeading,
        description,
        helpText = strings.formFailedToLoadMessageHelpText,
    } = props;

    return (
        <Message
            status="negative"
            heading={heading}
            description={(
                <ListView
                    layout="block"
                    spacing="sm"
                >
                    <Text>{description}</Text>
                    <Text>{helpText}</Text>
                </ListView>
            )}
        />
    );
}

export default FormFailedToLoadMessage;
