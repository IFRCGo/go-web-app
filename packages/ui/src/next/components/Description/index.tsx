import {
    _cs,
    isNotDefined,
} from '@togglecorp/fujs';

import TextLayout from '#next/base/TextLayout';
import {
    type TextVariant,
    textVariantToStyle,
} from '#next/utils/text';
import type {
    StatusType,
    TextSizeType,
} from '#utils/style';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    children?: React.ReactNode;
    variant?: TextVariant;
    status?: StatusType;
    textSize?: TextSizeType;
    /** Cuts the text after this many lines with an ellipsis; plain text shows in full on hover */
    maxLines?: 1 | 2 | 3 | 4;
    /** Keeps the line breaks and blank lines of plain text, such as paragraphs */
    withLineBreaks?: boolean;
    /**
     * Shown before the text and beside all its lines, such as an info icon for
     * a note; it is a size larger than the text, so it stays legible
     */
    icon?: React.ReactNode;
}

/**
 * Descriptive body text, such as the explanation under a heading. Takes the
 * same emphasis variants as Text. Renders nothing without children.
 */
function Description(props: Props) {
    const {
        className,
        children,
        variant = 'default',
        status,
        textSize,
        maxLines,
        withLineBreaks,
        icon,
    } = props;

    if (!children) {
        return null;
    }

    const { textColor, fontWeight } = textVariantToStyle[variant];

    const description = (
        <TextLayout
            as="div"
            className={_cs(
                styles.description,
                withLineBreaks && styles.withLineBreaks,
                isNotDefined(icon) && className,
            )}
            textColor={status ?? textColor}
            fontWeight={fontWeight}
            textSize={textSize}
            lineClamp={maxLines}
            title={maxLines && typeof children === 'string' ? children : undefined}
        >
            {children}
        </TextLayout>
    );

    if (isNotDefined(icon)) {
        return description;
    }

    return (
        <TextLayout
            as="div"
            className={_cs(styles.withIcon, className)}
            textColor={status ?? textColor}
            textSize={textSize}
        >
            <span
                className={styles.icon}
                aria-hidden
            >
                {icon}
            </span>
            {description}
        </TextLayout>
    );
}

export default Description;
