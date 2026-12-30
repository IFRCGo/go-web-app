import { type LinkVariant } from '@ifrc-go/ui/next';

import Link from '#components/next/Link';

interface Props {
    label: React.ReactNode;
    /** Not every DREF document is published yet */
    url: string | undefined;
    /** Defaults to the outlined button look */
    variant?: Exclude<LinkVariant, 'icon'>;
}

/** A link to a DREF document, shown disabled until the document has a URL */
function DrefDocumentLink(props: Props) {
    const {
        label,
        url,
        variant = 'secondary',
    } = props;

    return (
        // NOTE: the app Link disables itself without an href
        <Link
            href={url}
            variant={variant}
        >
            {label}
        </Link>
    );
}

export default DrefDocumentLink;
