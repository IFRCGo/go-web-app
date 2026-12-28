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
                label: strings.hrLinkOneCoord,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EQ2XIVDyiHFGh8G27WHDgnEBxS_tdNbtzfFw6nV6HXRaag',
            },
            {
                label: strings.hrLinkTwoOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETtWcMNEWz9LoNsUSQQSyiYBPTLLuZyur7y74Ho8l0ctxA',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.hrCategoriesCompetencies,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EVfz7uqjMHtFjE1JD8bd8TEBoWP_f-qIjBRQ-pkwKKDZkQ',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.hrHeading}
        >
            <SurgeCatalogueSection
                type="overview"
            >
                <div>{strings.hrOverviewDetail}</div>
            </SurgeCatalogueSection>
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
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueOtherHumanResources';
