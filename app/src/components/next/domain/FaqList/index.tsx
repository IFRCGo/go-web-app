import { useId } from 'react';
import { ListView } from '@ifrc-go/ui/next';

import FaqGroupContext from './context';

interface Props {
    /** Faq items */
    children: React.ReactNode;
}

/**
 * A list of questions, more tightly spaced than the surrounding sections so
 * collapsed questions read as one block. Opening a question closes the others.
 */
function FaqList(props: Props) {
    const { children } = props;
    const groupName = useId();

    return (
        <FaqGroupContext.Provider value={groupName}>
            <ListView
                layout="block"
                spacing="xs"
            >
                {children}
            </ListView>
        </FaqGroupContext.Provider>
    );
}

export default FaqList;
