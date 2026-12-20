import { useContext } from 'react';
import {
    ArrowRightUpLineIcon,
    ChevronRightLineIcon,
    DownloadFillIcon,
} from '@ifrc-go/icons';
import {
    _cs,
    isFalsyString,
} from '@togglecorp/fujs';

import LinkContext, { getHrefKind } from '#contexts/link';
import ButtonLayout, { type Props as ButtonLayoutProps } from '#next/base/ButtonLayout';
import TooltipLayout from '#next/base/TooltipLayout';
import { iconLook } from '#next/utils/button';
import {
    type StatusType,
    type TextSizeType,
} from '#utils/style';

import styles from './styles.module.css';

/**
 * text: reads like text, red on hover (the default);
 * underline: record names in tables, "View All" and sources;
 * primary and secondary: the filled and outlined button looks;
 * icon: a bare icon, named by `ariaLabel`.
 */
export type LinkVariant = 'text' | 'underline' | 'primary' | 'secondary' | 'icon';

type LinkLook = Pick<ButtonLayoutProps, 'tone' | 'fill' | 'withBorder' | 'shape' | 'withUnderline'>;

const variantToLook: Record<LinkVariant, LinkLook> = {
    text: { tone: 'neutral', fill: 'none', shape: 'inline' },
    underline: {
        tone: 'neutral',
        fill: 'none',
        shape: 'inline',
        withUnderline: true,
    },
    primary: { tone: 'primary', fill: 'solid' },
    secondary: { tone: 'primary', fill: 'none', withBorder: true },
    icon: iconLook,
};

interface BaseProps {
    className?: string;
    /** Without an href the content renders as plain text */
    href: string | null | undefined;
    /** The text, or the icon of an icon link */
    children?: React.ReactNode;
    /**
     * Forces the external treatment (new tab, up-right arrow); by default it
     * applies to absolute URLs on another origin
     */
    external?: boolean;
    /**
     * Unset by default: the link takes the size of the text around it. An
     * icon link's icon scales with it
     */
    textSize?: TextSizeType;
    disabled?: boolean;
    /** Keeps the text to one line, cut with an ellipsis; the full text shows on hover */
    withEllipsis?: boolean;
    /** Takes a status colour in place of the variant's, such as negative for reporting an issue */
    status?: StatusType;
}

/**
 * An icon link needs a name, shown as its tooltip, and shows nothing but its
 * icon; a download link shows the download icon after its text, in place of
 * the external arrow
 */
type LookProps =
    | {
        /** Defaults to text */
        variant?: Exclude<LinkVariant, 'icon'>;
        ariaLabel?: never;
        /** Adds a chevron after an internal link */
        withLinkIcon?: boolean;
        before?: React.ReactNode;
        download?: never;
    }
    | {
        variant?: Exclude<LinkVariant, 'icon'>;
        ariaLabel?: never;
        withLinkIcon?: never;
        before?: never;
        /** A link to a file: it shows the download icon, and no external arrow */
        download: true;
    }
    | {
        /** A bare icon: the children are the icon; an external one shows no arrow */
        variant: 'icon';
        /** The tooltip and the accessible name */
        ariaLabel: string;
        withLinkIcon?: never;
        before?: never;
        download?: never;
    };

export type Props = BaseProps & LookProps;

function getOrigin() {
    return typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
}

/**
 * A link. Internal links render through the router component given to the
 * link context, so navigation stays client-side; external links open in a
 * new tab and show the up-right arrow, and download links the download icon
 * instead. Text-like links flow with the text
 * around them, so they wrap inside a paragraph. On a dark surface the
 * colours switch automatically.
 */
function Link(props: Props) {
    const {
        className,
        href,
        children,
        variant = 'text',
        external: externalFromProps,
        withLinkIcon,
        before,
        download,
        ariaLabel,
        textSize,
        disabled,
        withEllipsis,
        status,
    } = props;

    const { renderInternal: InternalLink } = useContext(LinkContext);

    const hrefKind = isFalsyString(href) ? undefined : getHrefKind(href, getOrigin());
    const external = externalFromProps ?? hrefKind === 'external';
    const inactive = disabled || isFalsyString(href);

    const iconOnly = variant === 'icon';
    const look = { ...variantToLook[variant], tone: status ?? variantToLook[variant].tone };
    // NOTE: a cut line cannot flow with the text around it
    const withTextFlow = look.shape === 'inline' && !withEllipsis;
    const title = withEllipsis && typeof children === 'string' ? children : undefined;

    let icon: React.ReactNode;
    if (download && !iconOnly) {
        icon = <DownloadFillIcon />;
    } else if (external && !iconOnly) {
        icon = <ArrowRightUpLineIcon />;
    } else if (withLinkIcon) {
        icon = <ChevronRightLineIcon />;
    }

    const content = (
        <>
            <ButtonLayout
                // eslint-disable-next-line react/jsx-props-no-spreading
                {...look}
                withTextFlow={withTextFlow}
                className={className}
                before={download && iconOnly ? <DownloadFillIcon /> : before}
                after={icon}
                textSize={textSize}
                disabled={disabled}
                withEllipsizedContent={withEllipsis}
            >
                {children}
            </ButtonLayout>
            {iconOnly && (
                <TooltipLayout
                    description={ariaLabel}
                    withoutTriggerDescription
                />
            )}
        </>
    );

    const linkClassName = _cs(styles.link, withTextFlow && styles.withTextFlow);

    if (inactive) {
        return (
            <span
                className={linkClassName}
                role={iconOnly ? 'img' : undefined}
                aria-label={ariaLabel}
                title={title}
            >
                {content}
            </span>
        );
    }

    if (external) {
        return (
            <a
                className={linkClassName}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ariaLabel}
                download={download}
                title={title}
            >
                {content}
            </a>
        );
    }

    if (hrefKind === 'internal' && InternalLink) {
        return (
            <InternalLink
                className={linkClassName}
                href={href}
                aria-label={ariaLabel}
                title={title}
            >
                {content}
            </InternalLink>
        );
    }

    return (
        <a
            className={linkClassName}
            href={href}
            aria-label={ariaLabel}
            download={download}
            title={title}
        >
            {content}
        </a>
    );
}

export default Link;
