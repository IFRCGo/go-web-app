import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Message,
    Text,
} from '@ifrc-go/ui/next';

import i18n from './i18n.json';

interface Props {
    /** Defaults to "Not Available!" */
    heading?: React.ReactNode;
}

/** Says that a form can only be created in English */
function NonEnglishFormCreationMessage(props: Props) {
    const strings = useTranslation(i18n);

    const {
        heading = strings.nonEnglishFormCreationMessageHeading,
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
                    <Text>{strings.nonEnglishFormCreationMessageDescription}</Text>
                    <Text>{strings.nonEnglishFormCreationMessageHelpText}</Text>
                </ListView>
            )}
        />
    );
}

export default NonEnglishFormCreationMessage;
