import { WikiHelpSectionLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';

import Link from '#components/next/Link';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';

import i18n from './i18n.json';

interface Props {
    /** The wiki page and anchor, such as "user_guide/Preparedness#register" */
    pathName: string;
}

/** An icon link to a GO Wiki page, in the current language */
function WikiLink(props: Props) {
    const { pathName } = props;

    const strings = useTranslation(i18n);
    const lang = useCurrentLanguage();

    return (
        <Link
            href={`https://go-wiki.ifrc.org/${lang}/${pathName}`}
            variant="icon"
            ariaLabel={strings.wikiLinkLabel}
            textSize="xl"
            external
        >
            <WikiHelpSectionLineIcon />
        </Link>
    );
}

export default WikiLink;
