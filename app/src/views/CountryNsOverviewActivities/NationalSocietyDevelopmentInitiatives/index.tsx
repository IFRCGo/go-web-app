import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Section,
    SourceDisplay,
} from '@ifrc-go/ui/next';

import Link from '#components/next/Link';
import { type CountryOutletContext } from '#utils/outletContext';

import InitiativeCard from './InitiativeCard';

import i18n from './i18n.json';

function NationalSocietyDirectoryInitiatives() {
    const strings = useTranslation(i18n);

    const {
        countryResponse,
        countryResponsePending,
    } = useOutletContext<CountryOutletContext>();

    const initiatives = countryResponse?.initiatives ?? [];
    const hasInitiatives = initiatives.length > 0;

    return (
        <Section
            heading={strings.nSDirectoryInitiativesTitle}
            // TODO: Add Contacts link in description
            description={strings.nSDirectoryInitiativesDescription}
            pending={countryResponsePending}
            empty={!hasInitiatives}
            footerActions={hasInitiatives ? (
                <SourceDisplay>
                    <Link
                        href="https://www.ifrc.org/our-work/national-society-development/funds-national-society-development"
                        external
                        variant="underline"
                    >
                        {strings.ifrcNSDFunds}
                    </Link>
                </SourceDisplay>
            ) : undefined}
            layout="grid"
            layoutOptions={{
                numPreferredColumns: 3,
                minColumnSize: 'lg',
            }}
        >
            {initiatives.map((initiative) => (
                <InitiativeCard
                    key={initiative.id}
                    initiative={initiative}
                />
            ))}
        </Section>
    );
}

export default NationalSocietyDirectoryInitiatives;
