import { _cs } from '@togglecorp/fujs';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    href: string | null | undefined;
    /** The link text; without it the link prints its address */
    children?: React.ReactNode;
}

/**
 * A link in an export; it stays clickable in the PDF and opens in a new
 * tab. Renders nothing without an address.
 */
function PrintLink(props: Props) {
    const {
        className,
        href,
        children,
    } = props;

    if (!href) {
        return null;
    }

    return (
        <a
            className={_cs(styles.printLink, className)}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
        >
            {children ?? href}
        </a>
    );
}

export default PrintLink;
