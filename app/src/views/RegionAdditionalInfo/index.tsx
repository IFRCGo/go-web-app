import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    HtmlDisplay,
    KeyFigureCard,
    ListView,
    Message,
    Section,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isTruthyString } from '@togglecorp/fujs';

import { type RegionOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const {
        regionResponse,
        regionKeyFigureResponse,
    } = useOutletContext<RegionOutletContext>();

    const keyFigures = regionKeyFigureResponse?.results ?? [];
    const snippets = regionResponse?.snippets.filter(
        ({ snippet }) => isTruthyString(snippet),
    ) ?? [];

    if (keyFigures.length === 0 && snippets.length === 0) {
        return <Message heading={strings.noDataMessage} />;
    }

    return (
        <ListView
            layout="block"
            spacing="3xl"
        >
            {keyFigures.length > 0 && (
                <Section
                    heading={strings.keyFigureHeading}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    {keyFigures.map((keyFigure) => (
                        <KeyFigureCard
                            key={keyFigure.id}
                            // FIXME: fix typings from server (medium priority)
                            // FIXME: Do we need to round this similar to
                            // EmergencyDetails/KeyFigure?
                            value={Number.parseFloat(keyFigure.figure)}
                            label={(
                                <ListView
                                    layout="block"
                                    spacing="2xs"
                                >
                                    {keyFigure.deck}
                                    <Description variant="light">
                                        {resolveToString(
                                            strings.sourceLabel,
                                            { sourceValue: keyFigure.source },
                                        )}
                                    </Description>
                                </ListView>
                            )}
                        />
                    ))}
                </Section>
            )}
            {snippets.length > 0 && (
                <Section heading={strings.containerTitle}>
                    {snippets.map((snippet) => (
                        <HtmlDisplay
                            key={snippet.id}
                            value={snippet.snippet}
                        />
                    ))}
                </Section>
            )}
        </ListView>
    );
}

Component.displayName = 'RegionAdditionalInfo';
