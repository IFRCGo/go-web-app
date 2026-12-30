import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const securityRoleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueSecurityCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EfKdzU-bjxtGsCcf-d4FEQYBNrd7PpGbogU3IFxWSISX7A',
            },
            {
                label: strings.catalogueSecurityOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ET_mtrUE-8BHqSGRgt302CYB8OY8rh1mYOwDmLybD3v1mg',
            },
        ]),
        [strings],
    );

    const securityTechnical = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueSecurityTitle,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EYV496KJyh9BnYymU2B3d9kBvX_9Zo1wHkOJnynT9CTTBQ',
            },
        ]),
        [strings],
    );

    const securityRapidResponse = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueSecurityManagement',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueSecurityTitle}
            description={strings.catalogueSecurityDescription}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={securityRoleProfiles}
                />
                <CatalogueInfoCard
                    type="technicalCompetencyFramework"
                    links={securityTechnical}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={securityRapidResponse}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueSecurity';
