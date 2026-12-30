import { type Language } from '@ifrc-go/ui/contexts';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Message,
    Text,
} from '@ifrc-go/ui/next';
import {
    languageNameMapEn,
    resolveToString,
} from '@ifrc-go/ui/utils';

import i18n from './i18n.json';

interface Props {
    /** Defaults to "Edit not available in <selected> language!" */
    heading?: React.ReactNode;
    // FIXME: typings should be fixed in the server
    // this should be of type Language
    originalLanguage: string | undefined;
    selectedLanguage: Language;
}

/** Says that a form can only be edited in the language it was created in */
function LanguageMismatchMessage(props: Props) {
    const strings = useTranslation(i18n);

    const {
        heading,
        originalLanguage,
        selectedLanguage,
    } = props;

    // FIXME: this should not require cast
    const originalLanguageName = languageNameMapEn[originalLanguage as Language] ?? '--';
    const selectedLanguageName = languageNameMapEn[selectedLanguage] ?? '--';

    return (
        <Message
            status="negative"
            heading={heading ?? resolveToString(
                strings.languageMismatchMessageHeading,
                { selectedLanguage: selectedLanguageName },
            )}
            description={(
                <ListView
                    layout="block"
                    spacing="sm"
                >
                    <Text>
                        {resolveToString(
                            strings.languageMismatchMessageDescription,
                            {
                                originalLanguage: originalLanguageName,
                                selectedLanguage: selectedLanguageName,
                            },
                        )}
                    </Text>
                    <Text>{strings.languageMismatchMessageHelpText}</Text>
                </ListView>
            )}
        />
    );
}

export default LanguageMismatchMessage;
