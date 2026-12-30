import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const rapidResponsePersonnel = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cataloguePMERCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EagyYJ2dxJtJodnkN7u-KGABUEDjjQR8iGbFP3_BNl3Fgw',
            },
            {
                label: strings.cataloguePMEROfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ESQt4ETNFoJKlgdxpZsN-0ABhzfPBsBZzWHGnn1Cl923JA',
            },
        ]),
        [strings],
    );

    const services = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cataloguePMEREPoA,
                to: 'surgeCataloguePmerEmergencyPlanAction',
            },
        ]),
        [strings],
    );

    const evaluation = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cataloguePMERRTE,
                to: 'surgeCataloguePmerRealTimeEvaluation',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.cataloguePMERTitle}
            description={strings.cataloguePMERDetail}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={rapidResponsePersonnel}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.cataloguePMERPlanningHeading}
                    links={services}
                />
                <CatalogueInfoCard
                    heading={strings.cataloguePMEREvaluation}
                    links={evaluation}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCataloguePmer';
