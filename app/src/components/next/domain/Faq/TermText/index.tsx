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

/** A term followed by its explanation, as in "Operating timeframe: 45 days" */
function TermText(props: Props) {
    const {
        term,
        children,
        variant,
    } = props;

    return (
        <>
            <TextLayout
                fontWeight={variant === 'bold' ? 'semibold' : undefined}
                textDecoration={variant === 'underline' ? 'underline-dotted' : undefined}
            >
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
