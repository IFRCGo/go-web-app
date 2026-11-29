import { useContext } from 'react';
import {
    type HeadingLevel,
    HeadingLevelContext,
} from '@ifrc-go/ui/contexts';
import { TextLayout } from '@ifrc-go/ui/next/base';

type Variant = 'section' | 'subsection';

interface Props {
    children: React.ReactNode;
    /** section: a top-level block inside an answer; subsection: one under a section */
    variant: Variant;
}

// NOTE: a subsection sits under a section heading that is its sibling, not its parent
const variantToLevelOffset: Record<Variant, number> = {
    section: 1,
    subsection: 2,
};

const variantToFontWeight = {
    section: 'semibold',
    subsection: 'medium',
} as const;

/**
 * A heading inside an FAQ answer. It is upper-cased by style rather than in
 * the translated string, so translations keep their own casing conventions.
 */
function FaqHeading(props: Props) {
    const {
        children,
        variant,
    } = props;

    const { level: parentLevel } = useContext(HeadingLevelContext);
    const level = Math.min(parentLevel + variantToLevelOffset[variant], 6) as HeadingLevel;

    return (
        // FIXME: TextLayout has no dotted underline, which v2 subsection headings had
        <TextLayout
            as={`h${level}`}
            textSize="md"
            fontWeight={variantToFontWeight[variant]}
            textTransform="uppercase"
            textWrap="balance"
        >
            {children}
        </TextLayout>
    );
}

export default FaqHeading;
