import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import SurfaceContext from '#contexts/surface';
import TextColorContext from '#contexts/text-color';
import {
    getTextSizeClassName,
    type StatusType,
    type TextSizeType,
} from '#utils/style';

import InlineLayout, { type Props as InlineLayoutProps } from '../InlineLayout';

import styles from './styles.module.css';

/** The palette for text, border and fill together */
export type Tone = 'primary' | 'secondary' | 'neutral' | StatusType;
export type Fill = 'solid' | 'soft' | 'none';
/**
 * pill: padded with rounded ends; inline: text-like, no padding;
 * icon: an icon alone, at the icon size (round when filled or bordered)
 */
export type Shape = 'pill' | 'inline' | 'icon';

export interface Props extends Omit<InlineLayoutProps, 'withPadding' | 'withAdditionalInlinePadding' | 'withInlineDisplay'> {
    tone?: Tone;
    fill?: Fill;
    withBorder?: boolean;
    shape?: Shape;
    withUnderline?: boolean;
    /**
     * Lays the parts out as running text (with the inline shape): a long
     * label wraps with the sentence around it, and the icons stay with the
     * first and last words. For text-like links inside paragraphs
     */
    withTextFlow?: boolean;
    /**
     * Unset by default: the label takes the size around it, so a link
     * matches the text it sits in (a key figure's small label)
     */
    textSize?: TextSizeType;
    /** Shifts a given `textSize`; it has no effect without one */
    textSizeOffset?: number;
    disabled?: boolean;
    readOnly?: boolean;
    withFullWidth?: boolean;
}

const toneToClassName: Record<Tone, string> = {
    primary: styles.tonePrimary,
    secondary: styles.toneSecondary,
    neutral: styles.toneNeutral,
    positive: styles.tonePositive,
    information: styles.toneInformation,
    warning: styles.toneWarning,
    negative: styles.toneNegative,
};

const fillToClassName: Record<Fill, string> = {
    solid: styles.fillSolid,
    soft: styles.fillSoft,
    none: styles.fillNone,
};

const shapeToClassName: Record<Shape, string | undefined> = {
    pill: undefined,
    inline: styles.shapeInline,
    icon: styles.shapeIcon,
};

const WORD_JOINER = '\u2060';

/**
 * The look shared by buttons, links, tags, menu items and select triggers
 * (building block). Each exposed component maps its variant or status onto
 * these props. On a dark surface every tone switches to its on-dark colour,
 * and inside light text the neutral text-like look is light as well.
 */
function ButtonLayout(props: Props) {
    const {
        tone = 'neutral',
        fill = 'none',
        withBorder = false,
        shape = 'pill',
        withUnderline = false,
        withTextFlow = false,
        textSize,
        textSizeOffset,
        className,
        disabled,
        readOnly,
        withFullWidth,
        before,
        after,
        children,
        spacingOffset = 0,
        ...inlineLayoutProps
    } = props;

    // NOTE: the v2 button and link sizes: pills sit 3 steps below the
    // context spacing, text-like buttons 5 steps
    const shapeSpacingOffset = shape === 'pill' ? -3 : -5;

    const { dark } = useContext(SurfaceContext);
    const inLightText = useContext(TextColorContext) === 'light';

    const lookClassName = _cs(
        styles.buttonLayout,
        toneToClassName[tone],
        fillToClassName[fill],
        withBorder && styles.withBorder,
        shapeToClassName[shape],
        withUnderline && styles.withUnderline,
        dark && styles.onDark,
        inLightText && styles.inLightText,
        disabled && styles.disabled,
        readOnly && styles.readOnly,
        withFullWidth && styles.withFullWidth,
        !inlineLayoutProps.withEllipsizedContent && styles.withUncutLabel,
        getTextSizeClassName(textSize, textSizeOffset),
    );

    if (withTextFlow && shape === 'inline') {
        // NOTE: word joiners keep the icons with the first and last words.
        // Each joiner sits inside a nowrap wrapper with its icon, as Chrome
        // breaks next to an inline box even beside a joiner
        return (
            <span className={_cs(lookClassName, styles.withTextFlow, className)}>
                {before && (
                    <span className={styles.flowBefore}>
                        <span className={styles.flowIcon}>{before}</span>
                        {WORD_JOINER}
                    </span>
                )}
                {children}
                {after && (
                    <span className={styles.flowAfter}>
                        {WORD_JOINER}
                        <span className={styles.flowIcon}>{after}</span>
                    </span>
                )}
            </span>
        );
    }

    return (
        <InlineLayout
            withPadding={shape === 'pill'}
            withAdditionalInlinePadding={shape === 'pill'}
            withInlineDisplay
            className={_cs(lookClassName, className)}
            before={before}
            after={after}
            beforeContainerClassName={styles.before}
            afterContainerClassName={styles.after}
            spacingOffset={shapeSpacingOffset + spacingOffset}
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...inlineLayoutProps}
        >
            {children}
            <span className={styles.visualFeedback} />
        </InlineLayout>
    );
}

export default ButtonLayout;
