import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    DataDisplayList,
    ListView,
    MoreInfo,
    SourceDisplay,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import {
    type CountryOutletContext,
    type CountryResponse,
} from '#utils/outletContext';

import i18n from './i18n.json';

const year = new Date().getFullYear();

const legalStatusLink = 'https://ifrcorg.sharepoint.com/sites/OurIFRCLegal/SitePages/Legal-Resources.aspx';

type CountryDelegation = NonNullable<CountryResponse>['country_delegation'][number];
const countryDelegationKeySelector = (countryDelegation: CountryDelegation) => (
    `${countryDelegation.dotype_name}-${countryDelegation.hod_first_name}-${countryDelegation.hod_last_name}`
);

interface DelegationInformationProps {
    delegation: CountryDelegation;
}

function DelegationInformation(props: DelegationInformationProps) {
    const { delegation } = props;

    const strings = useTranslation(i18n);

    const name = [
        delegation.hod_first_name,
        delegation.hod_last_name,
    ].filter(isTruthyString).join(' ');

    const address = [
        delegation.address,
        delegation.city,
    ].filter(isTruthyString).join(', ');

    return (
        <DataDisplayList variant="strong-value">
            <DataDisplay
                label={resolveToString(
                    strings.countryIFRCPresenceHeadOfDelegation,
                    { delegationOfficeType: delegation.dotype_name },
                )}
                value={name}
                valueType="text"
            />
            {/* NOTE: Hide it for now, not sure if we can publish or not */}
            {/*
            <DataDisplay
                label={strings.countryIFRCContact}
                value={delegation.hod_mobile_number}
                valueType="text"
            />
              */}
            <DataDisplay
                label={strings.countryIFRCDelegationType}
                value={delegation.dotype_name}
                valueType="text"
            />
            <DataDisplay
                label={strings.countryIFRCLocation}
                value={address}
                valueType="text"
            />
        </DataDisplayList>
    );
}

function Presence() {
    const strings = useTranslation(i18n);

    const { countryResponse } = useOutletContext<CountryOutletContext>();

    return (
        <ListView
            layout="grid"
            layoutOptions={{ minColumnSize: 'md' }}
        >
            <Card
                heading={strings.countryIFRCPresenceTitle}
                withCompactHeading
                // NOTE: Hide it for now, not sure if we can publish or not
                // footerActions={(
                //     <DataDisplay
                //         label={strings.source}
                //         value={(
                //             <Link
                //                 href="https://data.ifrc.org/fdrs/ifrc-secretariat/"
                //                 external
                //                 variant="underline"
                //             >
                //                 {strings.fdrs}
                //             </Link>
                //         )}
                //     />
                // )}
                footer={(
                    <ListView layoutOptions={{ wrap: true }}>
                        <ListView spacing="2xs">
                            <Link
                                href={legalStatusLink}
                                external
                                variant="underline"
                            >
                                {strings.countryIFRCLegalStatus}
                            </Link>
                            <MoreInfo>
                                {strings.disclaimer}
                            </MoreInfo>
                        </ListView>
                        {isDefined(countryResponse?.disaster_law_url) && (
                            <Link
                                href={countryResponse.disaster_law_url}
                                external
                                variant="underline"
                            >
                                {strings.countryIFRCDisasterLaw}
                            </Link>
                        )}
                    </ListView>
                )}
            >
                {countryResponse?.country_delegation?.map((delegation) => (
                    <DelegationInformation
                        key={countryDelegationKeySelector(delegation)}
                        delegation={delegation}
                    />
                ))}
            </Card>
            {countryResponse?.icrc_presence?.icrc_presence && (
                <Card
                    heading={strings.countryICRCPresenceTitle}
                    withCompactHeading
                    footerActions={isDefined(countryResponse.icrc_presence.url) ? (
                        <SourceDisplay>
                            <Link
                                href={countryResponse.icrc_presence.url}
                                external
                                variant="underline"
                            >
                                {strings.icrc}
                            </Link>
                        </SourceDisplay>
                    ) : undefined}
                >
                    <Text>
                        {resolveToString(
                            strings.countryICRCConfirmedPartner,
                            { year },
                        )}
                    </Text>
                    {countryResponse.icrc_presence.key_operation && (
                        <Text>
                            <Link
                                href={countryResponse.icrc_presence.url}
                                external
                                variant="underline"
                            >
                                {strings.countryICRCKeyOperations}
                            </Link>
                            {' '}
                            {resolveToString(
                                strings.countryICRCWithin,
                                { name: countryResponse.name ?? '--' },
                            )}
                        </Text>
                    )}
                </Card>
            )}
        </ListView>
    );
}

export default Presence;
