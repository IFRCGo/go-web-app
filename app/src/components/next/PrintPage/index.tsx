import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    PrintPage as PrintPageBase,
    type PrintPageProps as PrintPageBaseProps,
} from '@ifrc-go/ui/next/print';

import ifrcLogo from '#assets/icons/ifrc-square.png';

import i18n from './i18n.json';

type Props = Omit<PrintPageBaseProps, 'logo' | 'readyMarkerId'>;

/**
 * The library PrintPage with the IFRC logo and the ready marker the PDF
 * service (go-api) waits for before it prints
 */
function PrintPage(props: Props) {
    const strings = useTranslation(i18n);

    return (
        <PrintPageBase
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
            logo={(
                <img
                    src={ifrcLogo}
                    alt={strings.printPageLogoAlt}
                />
            )}
            readyMarkerId="pdf-preview-ready"
        />
    );
}

export default PrintPage;
