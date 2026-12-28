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
                label: strings.catalogueLivelihoodCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EfES4Wzw9FhMuuheDrmLAgUB6hOMdb4Q_PxRvZNHI4PS9g',
            },
            {
                label: strings.catalogueLivelihoodOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ed_cp5Q9QVhBvX4Z2Awb0tYBirpsEI4ApLByl_X3HBX8eA',
            },
        ]),
        [strings],
    );

    const emergencyResponseData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                to: 'surgeCatalogueLivelihoodServices',
            },
        ]),
        [strings],
    );

    const resourceCenterData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.livelihoodscentre.org/',
            },
        ]),
        [strings],
    );

    const toolboxData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.livelihoodscentre.org/toolbox-intro/',
            },
        ]),
        [strings],
    );

    const indicatorData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.livelihoodscentre.org/indi/',
            },
        ]),
        [strings],
    );

    const householdData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.livelihoodscentre.org/documents/20720/100145/HES_Guidelines+3.0+(2014)/92cb5220-9278-4cd2-9fa7-1f5af063f3b7/',
            },
        ]),
        [strings],
    );

    const guidelinesData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.livelihoodscentre.org/documents/20720/100145/IFRC+Livelihoods+Guidelines_EN.PDF/9d230644-9b02-4249-8252-0d37e79ad346',
            },
        ]),
        [strings],
    );

    const foodSecurityData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.ifrc.org/Global/global-fsa-guidelines-en.pdf',
            },
        ]),
        [strings],
    );

    const centerData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLivelihoodLearnMore,
                href: 'https://www.livelihoodscentre.org/list-training',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalCompetencyFrameworkItemTitle,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETttjfpzsjdDrxWaSf7hP3ABQ4zRPhN1zDrNWS5drKTNJw',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueLivelihoodTitle}
            description={strings.catalogueLivelihoodDetail}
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
                    links={emergencyResponseData}
                    description={strings.catalogueLivelihoodServicesTitle}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.catalogueIFRCLivelihoodsResourceCenter}
                    links={resourceCenterData}
                    description={strings.catalogueIFRCLivelihoodsResourceCenterDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLivelihoodsToolbox}
                    links={toolboxData}
                    description={strings.catalogueLivelihoodsToolboxDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLivelihoodsIndicators}
                    links={indicatorData}
                    description={strings.catalogueLivelihoodsIndicatorsDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueHouseholdEconomicsSecurity}
                    links={householdData}
                    description={strings.catalogueHouseholdEconomicsSecurityDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLivelihoodsGuidelines}
                    links={guidelinesData}
                    description={strings.catalogueLivelihoodsGuidelinesDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLivelihoodsFoodSecurity}
                    links={foodSecurityData}
                    description={strings.catalogueLivelihoodsFoodSecurityDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLivelihoodsResource}
                    links={centerData}
                    description={strings.catalogueLivelihoodsResourceDescription}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueLivelihood';
