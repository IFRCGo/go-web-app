import { TextLayout } from '@ifrc-go/ui/next/base';
import { isDefined } from '@togglecorp/fujs';

type Variant = 'bold' | 'underline';

interface Props {
    /**
     * Carries its own colon, so translations keep control of the punctuation
     * (French and Spanish put a space before it)
     */
    term: string;
    /** The rest of the sentence; omitted where the term stands alone */
    children?: React.ReactNode;
    variant: Variant;
}

// FIXME: TextLayout has no dotted underline, so underlined terms are medium weight
const variantToFontWeight = {
    bold: 'semibold',
    underline: 'medium',
} as const satisfies Record<Variant, string>;

/** A term followed by its explanation, as in "Operating timeframe: 45 days" */
function TermText(props: Props) {
    const {
        term,
        children,
        variant,
    } = props;

    return (
        <>
            <TextLayout fontWeight={variantToFontWeight[variant]}>
                {term}
            </TextLayout>
            {isDefined(children) && (
                <>
                    {' '}
                    {children}
                </>
            )}
        </>
    );
}

export default TermText;
