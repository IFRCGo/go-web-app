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
                label: strings.catalogueITCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EdRtpzYtoFhNnrXHDiEc74ABKv7njX3cz1-jPl1SxWqWSg',
            },
            {
                label: strings.catalogueITOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETEdR5wmWSdHqw2o2nJRMeYBN9M7VZBZJ5blIgn67vFdzQ',
            },
            {
                label: strings.catalogueDSCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQDtrX8gMjdPQ4CMfMroIj9VAQgZdzBve91RXBjev0Ir7BY',
            },
            {
                label: strings.catalogueDSOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQDoLWIUDOKdRIsqiiBaS_kLASSE6xwghl5ppP1WbXQJVeg',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueITTechnical,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQDLuy0m_QmhSpBry1BRyOVlAefldFleoJ3iS0p8kkdfH3w',
            },
        ]),
        [strings],
    );

    const emergencyResponseData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueITLearnMore,
                to: 'surgeCatalogueInformationTechnologyEruItTelecom',
            },
        ]),
        [strings],
    );

    const rolesResponsibilities = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueITLearnMore,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQCgKsew7QmAR4hyhgzth85EAe9viC7zXFpjvbwwieorq9E',
            },
        ]),
        [strings],
    );

    const serviceCatalogue = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueITLearnMore,
                href: 'https://ifrcorg.sharepoint.com/:x:/s/IFRCSharing/IQCpBcABvCW2QL8fMGKx8LgJAaNW93UtuO5ClLNovfwWxFA',
            },
        ]),
        [strings],
    );

    const jobAids = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueITLearnMore,
                href: 'https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgAn2xGtgTc4QauHXK-0Su09AQbWhFUJJL58mUrrp4GNWrg',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueITTitle}
            description={strings.catalogueITIntro}
        >
            <p>
                <b>{strings.catalogueITTDetailBold}</b>
                {strings.catalogueITTDetail}
            </p>
            <p>
                <b>{strings.catalogueITDDetailBold}</b>
                {strings.catalogueITDDetail}
            </p>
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
                    links={frameworkData}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={emergencyResponseData}
                    description={strings.catalogueITServicesDetail}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.catalogueITRole}
                    links={rolesResponsibilities}
                    description={strings.catalogueITRoleDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueITServiceCatalogue}
                    links={serviceCatalogue}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueITJobAids}
                    links={jobAids}
                />
            </SurgeCatalogueSection>

        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueInformationTechnology';
