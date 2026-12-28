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
                label: strings.catalogueShelterProgrammeCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EYHx8KJbzVxIqAwtECnKMFcBNXyLPfKyn73kN1mTPBCKJQ',
            },
            {
                label: strings.catalogueShelterProgrammeLeader,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EY7PPODOBZtPjywd_TVgFEcBmd3r0IAQj-6FKEz4tO00zA',
            },
            {
                label: strings.catalogueShelterProgrammeTechnical,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EUBrQE-_aatMvfUaBR69XWMBMuR6n3YEFoUgyhbsOayvhQ',
            },
            {
                label: strings.catalogueClusterCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EXP0VQ7Tpn1Er_QH8bOk-IYBdqlK7oVvx470Vi9v-7YNAg',
            },
        ]),
        [strings],
    );

    const technicalData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueShelterAndSettlement,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQASE04__XmuSKuLSbOfLkpxAajYZB4gIwT9fLvbNTUVrfE',
            },
        ]),
        [strings],
    );

    const catalogueServiceShelter = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueServiceShelterLink,
                to: 'surgeCatalogueShelterCoordinatorTeam',
            },
        ]),
        [strings],
    );

    const catalogueServiceCoordinator = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueShelterProgrammingLink,
                to: 'surgeCatalogueShelterTechnicalTeam',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueShelterTitle}
            description={strings.catalogueShelterDetail}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={roleProfiles}
                />
                <CatalogueInfoCard
                    type="technicalCompetencyFramework"
                    links={technicalData}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.catalogueServiceShelter}
                    links={catalogueServiceShelter}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueShelterProgramming}
                    links={catalogueServiceCoordinator}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueShelter';
