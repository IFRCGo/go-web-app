import { type LanguageContextProps } from '@ifrc-go/ui/contexts';
import { noOp } from '@togglecorp/fujs';

// Serves the bundled (English) strings of each component without provider warnings.
const bundledLanguageContext: LanguageContextProps = {
    currentLanguage: 'en',
    setCurrentLanguage: noOp,
    languageNamespaceStatus: {},
    setLanguageNamespaceStatus: noOp,
    strings: {},
    setStrings: noOp,
    registerNamespace: noOp,
};

export default bundledLanguageContext;
