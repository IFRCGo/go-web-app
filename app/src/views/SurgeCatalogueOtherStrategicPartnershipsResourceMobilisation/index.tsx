import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const roleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.linkOne,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbNoFYfsY0lIk8nJpabCzgkBCaEmXftIVcLjcQu2rvm7EA',
            },
            {
                label: strings.linkTwo,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EaYOwWRnsulCntS67s2NMAAB2YOyhxyD_0Z9nDeDiYakqw',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.partnershipHeading}
        >
            <SurgeCatalogueSection
                type="overview"
            >
                <div>{strings.otherOverviewDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={roleProfiles}
                />
            </SurgeCatalogueSection>

        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueOtherStrategicPartnershipsResourceMobilisation';
