import { DownloadFillIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    InlineView,
    ListView,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';

import Link from '#components/next/Link';

import i18n from './i18n.json';

interface Props {
    name: string;
    /** When the document was published, or the period it covers */
    date?: React.ReactNode;
    href: string | null | undefined;
}

/**
 * A downloadable document on one line: its name, its date and a download
 * link; list them in a block ListView with separators
 */
function DocumentListItem(props: Props) {
    const {
        name,
        date,
        href,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <InlineView
            wrapBreakpoint="none"
            spacing="md"
            after={(
                <ListView spacing="md">
                    {date && (
                        <Text variant="light">
                            {date}
                        </Text>
                    )}
                    <Link
                        href={href}
                        external
                        variant="icon"
                        ariaLabel={resolveToString(
                            strings.documentListItemDownloadLabel,
                            { name },
                        )}
                    >
                        <DownloadFillIcon />
                    </Link>
                </ListView>
            )}
        >
            <Text
                variant="medium"
                withEllipsis
            >
                {name}
            </Text>
        </InlineView>
    );
}

export default DocumentListItem;
