import { useContext } from 'react';
import { ExpandableSection } from '@ifrc-go/ui/next';

import FaqGroupContext from '../FaqList/context';

interface Props {
    /** Anchor id, stable in a way the translated question is not */
    name: string;
    question: React.ReactNode;
    /** The answer; its children are stacked, so do not wrap them in one element */
    children: React.ReactNode;
}

/** A question that expands to show its answer; inside a FaqList only one stays open */
function Faq(props: Props) {
    const {
        name,
        question,
        children,
    } = props;

    const groupName = useContext(FaqGroupContext);

    return (
        <ExpandableSection
            id={name}
            heading={question}
            name={groupName}
        >
            {children}
        </ExpandableSection>
    );
}

export default Faq;
