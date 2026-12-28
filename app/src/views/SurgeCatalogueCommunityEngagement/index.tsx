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
                label: strings.communityEngagementCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EZVuH1YHpyhBmk4FqGvLjGwBzn3NrfPHQSbFJ6saNUUdeA',
            },
            {
                label: strings.communityEngagementOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ES9FRfhJCYhBglzjsHm84pYBKlo6qMx-kyQILQntuTt5aw',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalFrameworkCEA,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Edrjy2fp-NpKslCklWup1BkBI_JykrE0ouEDwoysoekCyg',
            },
        ]),
        [strings],
    );

    const ceaData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.ifrcCEA,
                href: 'https://www.ifrc.org/CEA',
            },
        ]),
        [strings],
    );

    const ceaHubData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.ceaHubData,
                href: 'https://www.communityengagementhub.org/',
            },
        ]),
        [strings],
    );

    const ceaServicesData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.ceaLearnMore,
                to: 'surgeCatalogueCommunityEngagementRapidResponse',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.communityEngagementTitle}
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
                    links={frameworkData}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={ceaServicesData}
                    description={strings.rapidResponseDetails}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.ceaTitle}
                    links={ceaData}
                    description={strings.ceaDetails}
                />
                <CatalogueInfoCard
                    heading={strings.communityEngagementHubTitle}
                    links={ceaHubData}
                    description={strings.communityEngagementHubDetails}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCommunityEngagement';
