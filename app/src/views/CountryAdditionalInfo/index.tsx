import { useMemo } from 'react';
import {
    useOutletContext,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createStringColumn,
    HtmlDisplay,
    ListView,
    Message,
    Section,
    Table,
    TabPage,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import {
    type CountryOutletContext,
    type CountryResponse,
} from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

type CountryContactsType = NonNullable<CountryResponse['contacts']>[number];

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { countryId } = useParams<{ countryId: string }>();
    const { countryResponse } = useOutletContext<CountryOutletContext>();

    const {
        pending: countrySnippetPending,
        response: countrySnippetResponse,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/country_snippet/',
        query: { country: Number(countryId) },
    });

    const hasCountrySnippet = countrySnippetResponse?.results
        && countrySnippetResponse.results.length > 0;

    const hasCountryContacts = countryResponse?.contacts
        && countryResponse.contacts.length > 0;

    const hasCountryLinks = countryResponse?.links
        && countryResponse.links.length > 0;

    const strings = useTranslation(i18n);

    const contactTableColumns = useMemo(
        () => ([
            createStringColumn<CountryContactsType, number>(
                'name',
                strings.columnName,
                (item) => item.name,
            ),
            createStringColumn<CountryContactsType, number>(
                'title',
                strings.columnTitle,
                (item) => item.title,
            ),
            createStringColumn<CountryContactsType, number>(
                'ctype',
                strings.columnType,
                (item) => item.ctype,
            ),
            createStringColumn<CountryContactsType, number>(
                'email',
                strings.columnEmail,
                (item) => item.email,
            ),
        ]),
        [
            strings.columnName,
            strings.columnTitle,
            strings.columnType,
            strings.columnEmail,
        ],
    );

    const isDataAvailable = hasCountryLinks || hasCountryContacts || hasCountrySnippet;

    return (
        <TabPage>
            {/* NOTE: the other country tabs show their wiki link in their sub-tab
            row; with no sub-tabs, this one leads the content instead of
            joining the country tabs */}
            <Section actions={<WikiLink pathName="user_guide/Country_Pages#additional-data" />} />
            {hasCountrySnippet && (
                <ListView layout="block">
                    {countrySnippetResponse.results.map((snippet) => (
                        <HtmlDisplay
                            key={snippet.id}
                            value={snippet.snippet}
                        />
                    ))}
                </ListView>
            )}
            {hasCountryContacts && (
                <Section heading={strings.contactTitle}>
                    <Table
                        caption={strings.contactTitle}
                        columns={contactTableColumns}
                        keySelector={numericIdSelector}
                        data={countryResponse.contacts}
                    />
                </Section>
            )}
            {hasCountryLinks && (
                <Section heading={strings.linkTitle}>
                    <ListView layout="block">
                        {countryResponse.links.map((link) => (
                            <Link
                                key={link.id}
                                href={link.url}
                                external
                            >
                                {link.title}
                            </Link>
                        ))}
                    </ListView>
                </Section>
            )}
            {!isDataAvailable && (
                <Message
                    pending={countrySnippetPending}
                    description={!countrySnippetPending && strings.noDataMessage}
                />
            )}
        </TabPage>
    );
}

Component.displayName = 'CountryAdditionalInfo';
