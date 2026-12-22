import TextLayout from '#next/base/TextLayout';
import {
    type TextVariant,
    textVariantToStyle,
} from '#next/utils/text';
import type {
    StatusType,
    TextSizeType,
} from '#utils/style';

export type { TextVariant };

export interface Props {
    className?: string;
    children?: React.ReactNode;
    variant?: TextVariant;
    /** Colours the text with a status colour; the weight still follows the variant */
    status?: StatusType;
    textSize?: TextSizeType;
    /** Keeps the text on one line, cut short with its full text on hover */
    withEllipsis?: boolean;
}

/**
 * Inline text with an emphasis variant and an optional status colour. On a
 * dark surface the colours switch to their on-dark forms automatically.
 */
function Text(props: Props) {
    const {
        className,
        children,
        variant = 'default',
        status,
        textSize,
        withEllipsis,
    } = props;

    const { textColor, fontWeight } = textVariantToStyle[variant];

    return (
        <TextLayout
            className={className}
            textColor={status ?? textColor}
            fontWeight={fontWeight}
            textSize={textSize}
            withEllipsis={withEllipsis}
            title={withEllipsis && typeof children === 'string' ? children : undefined}
        >
            {children}
        </TextLayout>
    );
}

export default Text;
