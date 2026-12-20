import { useOutletContext } from 'react-router-dom';
import { RedCrossNationalSocietyIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    Description,
    HtmlDisplay,
    KeyFigureCard,
    ListView,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import {
    DEFAULT_INVALID_TEXT,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isTruthyString,
    isValidEmail,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type RegionOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { regionResponse } = useOutletContext<RegionOutletContext>();

    return (
        <ListView
            layout="block"
            spacing="3xl"
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <KeyFigureCard
                    icon={<RedCrossNationalSocietyIcon />}
                    value={Number(regionResponse?.national_society_count)}
                    format="compact"
                    label={(
                        <ListView
                            layout="block"
                            spacing="2xs"
                        >
                            {resolveToString(
                                strings.regionalProfileNationalSocietyTitle,
                                {
                                    regionName: regionResponse?.region_name
                                        ?? DEFAULT_INVALID_TEXT,
                                },
                            )}
                            <Description variant="light">
                                {strings.regionalProfileSource}
                            </Description>
                        </ListView>
                    )}
                />
            </ListView>
            {regionResponse?.profile_snippets.filter(
                ({ snippet }) => isTruthyString(snippet),
            ).map((profileSnippet) => (
                <Section
                    key={profileSnippet.id}
                    heading={profileSnippet.title}
                >
                    <HtmlDisplay value={profileSnippet.snippet} />
                </Section>
            ))}
            {regionResponse?.links && regionResponse.links.length > 0 && (
                <Section
                    heading={strings.regionalProfileAdditionalLinks}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    {regionResponse.links.map((link) => (
                        <Link
                            key={link.id}
                            href={link.url}
                            external
                            withLinkIcon
                        >
                            {link.title}
                        </Link>
                    ))}
                </Section>
            )}
            {regionResponse?.contacts && regionResponse.contacts.length > 0 && (
                <Section
                    heading={strings.regionProfileContacts}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 4 }}
                >
                    {regionResponse.contacts.map((contact) => (
                        <Card
                            key={contact.id}
                            heading={contact.name}
                            withCompactHeading
                            description={contact.title}
                        >
                            {isDefined(contact.ctype) && (
                                <Text>{contact.ctype}</Text>
                            )}
                            {isValidEmail(contact.email) ? (
                                <Link
                                    href={`mailto:${contact.email}`}
                                    external
                                    withLinkIcon
                                    withEllipsis
                                >
                                    {contact.email}
                                </Link>
                            ) : (
                                <Text>{contact.email}</Text>
                            )}
                        </Card>
                    ))}
                </Section>
            )}
        </ListView>
    );
}

Component.displayName = 'RegionProfile';
