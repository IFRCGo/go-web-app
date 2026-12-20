import { _cs } from '@togglecorp/fujs';

import type { HeadingLevel } from '#contexts/heading-level';

import Heading, { type HeadingVariant } from '../Heading';
import MoreInfo from '../MoreInfo';

import styles from './styles.module.css';

interface Props {
    id: string;
    level: HeadingLevel;
    variant: HeadingVariant;
    children: React.ReactNode;
    info?: React.ReactNode;
    /** Shows an asterisk after the heading */
    required?: boolean;
    /**
     * Keeps the heading on one line, cut with an ellipsis (the info icon stays
     * visible); a text heading shows in full on hover
     */
    withEllipsis?: boolean;
}

/** The heading of a container flavour, with its info trigger (internal) */
const WORD_JOINER = '\u2060';

function FlavourHeading(props: Props) {
    const {
        id,
        level,
        variant,
        children,
        info,
        required,
        withEllipsis,
    } = props;

    const heading = (
        <Heading
            className={_cs(
                info && !withEllipsis && styles.inlineHeading,
                withEllipsis && styles.ellipsized,
            )}
            id={id}
            level={level}
            variant={variant}
            title={withEllipsis && typeof children === 'string' ? children : undefined}
        >
            {children}
            {required && (
                <span
                    className={styles.asterisk}
                    aria-hidden
                >
                    {WORD_JOINER}
                    *
                </span>
            )}
        </Heading>
    );

    if (!info) {
        return heading;
    }

    if (withEllipsis) {
        return (
            <div className={styles.ellipsizedRow}>
                {heading}
                <span className={styles.icon}>
                    <MoreInfo heading={children}>{info}</MoreInfo>
                </span>
            </div>
        );
    }

    // NOTE: the heading and the icon flow inline, so the icon follows the
    // last word of a wrapped heading. Word joiners keep the asterisk and the
    // icon with that word; the icon's joiner sits inside a nowrap wrapper as
    // Chrome breaks before an inline box even after a joiner. The icon stays
    // outside the heading element so its name is not read as part of it
    return (
        <div>
            {heading}
            <span className={styles.info}>
                {WORD_JOINER}
                <span className={styles.icon}>
                    <MoreInfo heading={children}>{info}</MoreInfo>
                </span>
            </span>
        </div>
    );
}

export default FlavourHeading;
