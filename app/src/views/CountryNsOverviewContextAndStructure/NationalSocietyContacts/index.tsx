import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createElementColumn,
    createLinkColumn,
    createStringColumn,
    Section,
    Table,
    Text,
    type TextProps,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';

import { type CountryOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

type ContactListItem = NonNullable<NonNullable<CountryOutletContext['countryResponse']>['contacts']>[number];

function NationalSocietyContacts() {
    const strings = useTranslation(i18n);

    const { countryResponse } = useOutletContext<CountryOutletContext>();

    const contacts = countryResponse?.contacts;

    const columns = useMemo(
        () => ([
            createElementColumn<ContactListItem, number, TextProps>(
                'name',
                '',
                Text,
                (_, item) => ({
                    children: item.name,
                    variant: 'strong',
                }),
                { width: 'sm' },
            ),
            createStringColumn<ContactListItem, number>(
                'title',
                '',
                (item) => item.title,
                { width: 'sm' },
            ),
            createLinkColumn<ContactListItem, number>(
                'email',
                '',
                (item) => item.email,
                (item) => `mailto:${item.email}`,
            ),
        ]),
        [],
    );

    return (
        <Section heading={strings.nSContactsTitle}>
            <Table
                caption={strings.nSContactsTitle}
                data={contacts}
                columns={columns}
                keySelector={numericIdSelector}
                headersHidden
            />
        </Section>
    );
}

export default NationalSocietyContacts;
