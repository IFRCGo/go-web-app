import { useOutletContext } from 'react-router-dom';
import {
    HtmlDisplay,
    ListView,
    Section,
} from '@ifrc-go/ui/next';

import { type RegionOutletContext } from '#utils/outletContext';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { regionResponse } = useOutletContext<RegionOutletContext>();

    return (
        <ListView
            layout="block"
            spacing="3xl"
        >
            {regionResponse?.preparedness_snippets.map((snippet) => (
                <Section
                    key={snippet.id}
                    heading={snippet.title}
                >
                    <HtmlDisplay value={snippet.snippet} />
                </Section>
            ))}
        </ListView>
    );
}

Component.displayName = 'RegionPreparedness';
