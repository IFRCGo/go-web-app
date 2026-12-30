import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import LayoutDefaultsContext from '#contexts/layout-defaults';
import TextColorContext from '#contexts/text-color';
import {
    type FontWeightType,
    getFontWeightClassName,
    getTextColorClassName,
    getTextSizeClassName,
    type TextColorType,
    type TextSizeType,
} from '#utils/style';

import styles from './styles.module.css';

type TextElement = 'span' | 'p' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'dt' | 'dd' | 'label' | 'legend' | 'figcaption';

export interface Props extends Omit<React.HTMLAttributes<HTMLElement>, 'className'> {
    /** Element to render; pick the one that matches the meaning of the text */
    as?: TextElement;
    className?: string;
    elementRef?: React.Ref<HTMLElement>;
    /** Only for `as="label"` */
    htmlFor?: string;
    /**
     * Unset by default: the text takes the size around it (the text in a
     * tooltip follows the tooltip's size)
     */
    textSize?: TextSizeType;
    /** Shifts a given `textSize`; it has no effect without one */
    textSizeOffset?: number;
    textColor?: TextColorType;
    fontWeight?: FontWeightType;
    fontWeightOffset?: number;
    textAlign?: 'start' | 'center' | 'end';
    textTransform?: 'uppercase';
    /** underline-dotted: a term explained elsewhere, such as a glossary term */
    textDecoration?: 'underline' | 'underline-dotted';
    /** balance: even line lengths, for headings and short centred text */
    textWrap?: 'balance' | 'nowrap';
    /** Truncate after this many lines with an ellipsis */
    lineClamp?: 1 | 2 | 3 | 4;
    /** One line, cut short with an ellipsis wherever it runs out of room */
    withEllipsis?: boolean;
}

const textAlignToClassName = {
    start: styles.textAlignStart,
    center: styles.textAlignCenter,
    end: styles.textAlignEnd,
};

const textDecorationToClassName = {
    underline: styles.textDecorationUnderline,
    'underline-dotted': styles.textDecorationUnderlineDotted,
};

const lineClampToClassName = {
    1: styles.lineClampOne,
    2: styles.lineClampTwo,
    3: styles.lineClampThree,
    4: styles.lineClampFour,
};

/**
 * Text with token-backed size, colour and weight (building block).
 * Exposed text components (Text, Description, Heading, DisplayLabel) map
 * their variants onto these props; text size follows layout-default offsets.
 * Text-like links inside light text are light as well.
 */
function TextLayout(props: Props) {
    const {
        as: Element = 'span',
        className,
        elementRef,
        textSize,
        textSizeOffset = 0,
        textColor,
        fontWeight,
        fontWeightOffset,
        textAlign,
        textTransform,
        textDecoration,
        textWrap,
        lineClamp,
        withEllipsis,
        children,
        ...otherProps
    } = props;

    const { textSizeOffset: contextTextSizeOffset } = useContext(LayoutDefaultsContext);
    const parentTextColor = useContext(TextColorContext);

    return (
        <TextColorContext.Provider value={textColor ?? parentTextColor}>
            <Element
                // eslint-disable-next-line react/jsx-props-no-spreading
                {...otherProps}
                ref={elementRef as React.Ref<never>}
                className={_cs(
                    styles.textLayout,
                    getTextSizeClassName(textSize, textSizeOffset + contextTextSizeOffset),
                    getTextColorClassName(textColor),
                    getFontWeightClassName(fontWeight, fontWeightOffset),
                    textAlign && textAlignToClassName[textAlign],
                    textTransform === 'uppercase' && styles.uppercase,
                    textDecoration && textDecorationToClassName[textDecoration],
                    textWrap === 'balance' && styles.textWrapBalance,
                    textWrap === 'nowrap' && styles.textWrapNowrap,
                    lineClamp && lineClampToClassName[lineClamp],
                    withEllipsis && styles.ellipsized,
                    className,
                )}
            >
                {children}
            </Element>
        </TextColorContext.Provider>
    );
}

export default TextLayout;
