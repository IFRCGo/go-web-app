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
                label: strings.cataloguePGICoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EU4km4Q5WBFIltLi-YiN4oQBPyI_sGUoOKNL_thTbCc-BQ',
            },
            {
                label: strings.cataloguePGIOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EXAvSIocmO9HuTVxaSKchzQBajb88vIfI9_2K_Od2HN-kg',
            },
        ]),
        [strings],
    );

    const technicalProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cataloguePGI,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbXcICqULRhBss7nNlI-YUwB0JMTv-_fqTQlUpT2H0Cr7g',
            },
        ]),
        [strings],
    );

    const rapidResponseData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueProtectionGender,
                to: 'surgeCataloguePgiServices',
            },
        ]),
        [strings],
    );

    const standardData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueProtectionLearnMore,
                href: 'https://www.ifrc.org/document/minimum-standards-pgi-emergencies',
            },
        ]),
        [strings],
    );

    const roofData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueProtectionLearnMore,
                href: 'https://www.ifrc.org/media/48958',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueProtection}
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
                    links={technicalProfiles}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={rapidResponseData}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.catalogueStandard}
                    links={standardData}
                    description={strings.catalogueStandardDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueAllUnderOneRoof}
                    links={roofData}
                    description={strings.catalogueAllUnderOneRoofDescription}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCataloguePgi';
