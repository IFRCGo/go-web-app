import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createElementColumn,
    createLinkColumn,
    createStringColumn,
    Heading,
    ListView,
    Section,
    Table,
    Text,
    type TextProps,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
    mapToList,
} from '@togglecorp/fujs';

import { type CountryOutletContext } from '#utils/outletContext';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type GetPartnerResponse = GoApiResponse<'/api/v2/country-supporting-partner/'>;
type ContactListItem = NonNullable<GetPartnerResponse['results']>[number];

function getContactName(item: ContactListItem) {
    if (isDefined(item.first_name) && isDefined(item.last_name)) {
        return `${item.first_name} ${item.last_name}`;
    }
    if (isDefined(item.first_name)) {
        return `${item.first_name}`;
    }
    if (isDefined(item.last_name)) {
        return `${item.last_name}`;
    }
    return null;
}

function SupportingPartnersContacts() {
    const strings = useTranslation(i18n);

    const { countryId } = useOutletContext<CountryOutletContext>();

    const {
        pending: supportingPartnerPending,
        response: supportingPartnerResponse,
    } = useRequest({
        url: '/api/v2/country-supporting-partner/',
        skip: isNotDefined(countryId),
        query: {
            country: isDefined(countryId) ? [Number(countryId)] : undefined,
        },
    });

    const partnersGroupedByType = (
        listToGroupList(
            supportingPartnerResponse?.results,
            (item) => item.supporting_type_display,
            (item) => item,
        )
    );

    const groupedPartnersList = mapToList(
        partnersGroupedByType,
        (contacts, contactType) => ({ label: contactType, value: contacts }),
    );

    const columns = useMemo(
        () => ([
            createElementColumn<ContactListItem, number, TextProps>(
                'name',
                '',
                Text,
                (_, item) => ({
                    children: getContactName(item),
                    variant: 'strong',
                }),
            ),
            createStringColumn<ContactListItem, number>(
                'position',
                '',
                (item) => item.position,
            ),
            createLinkColumn<ContactListItem, number>(
                'email',
                '',
                (item) => item.email,
                (item) => (isDefined(item.email) ? `mailto:${item.email}` : undefined),
            ),
        ]),
        [],
    );

    return (
        <Section
            heading={strings.supportingPartnersContactsTitle}
            pending={supportingPartnerPending}
            empty={isNotDefined(groupedPartnersList) || groupedPartnersList.length === 0}
        >
            {groupedPartnersList?.map((groupedPartner) => (
                <ListView
                    key={groupedPartner.label}
                    layout="block"
                    spacing="sm"
                >
                    {/* NOTE: the table caption is visually hidden */}
                    <Heading variant="group">
                        {groupedPartner.label}
                    </Heading>
                    <Table
                        caption={groupedPartner.label}
                        columns={columns}
                        data={groupedPartner.value}
                        headersHidden
                        keySelector={numericIdSelector}
                    />
                </ListView>
            ))}
        </Section>
    );
}

export default SupportingPartnersContacts;
