import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const reliefTechnical: CatalogueLink[] = [
        {
            label: strings.catalogueReliefTitle,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EfyJmGf6d9NEniDFNg3KqAMBK9J0_iE2Ff-hAdR4HGJKgw',
        },
    ];

    const reliefEmergency: CatalogueLink[] = [
        {
            label: strings.eruReliefTitle,
            to: 'surgeCatalogueReliefEru',
        },
    ];

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueReliefTitle}
            description={strings.catalogueReliefDescription}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="technicalCompetencyFramework"
                    links={reliefTechnical}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={reliefEmergency}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueRelief';
