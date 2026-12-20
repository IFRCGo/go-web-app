import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const rapidResponseRoleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.assessmentCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EQ9QFbNL6cxNnLmDUT166lYBFZ-nDf5Pn6Z79NnrAJAuSw',
            },
            {
                label: strings.informationAnalysisOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EWavntSyEd9CsehUObMQOJ0B9R8xDouAJOgTAgPvzcLOpw',
            },
            {
                label: strings.primaryDataCollectionOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETQ2bJvxaQNGoXzEjf2IjNcB16FwnTxS-Jct1yf539FZ3A',
            },
            {
                label: strings.mappingAndVisualizationOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EfRPUaQzIH1Emzi0mrJq5S8BzQZs4vvXQjKq3gfAzqMrJg',
            },
        ]),
        [strings],
    );

    const technicalCompetencyFrameworkInfo = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalCompetencyFrameworkAssessment,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbmgwMFvUHtFkkc26GZhAo0BIuwI2UWSkrFyehAq7ZfT6g',
            },
        ]),
        [strings],
    );

    const assessmentCellInfo = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.assessmentCell,
                to: 'surgeCatalogueEmergencyNeedsAssessmentCell',
            },
        ]),
        [strings],
    );

    const assessmentAndPlanningInfo = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.fedNet,
                href: 'https://idp.ifrc.org/SSO/SAMLLogin?loginToSp=https://fednet.ifrc.org&returnUrl=https://fednet.ifrc.org/en/resources/disasters/disaster-and-crisis-mangement/assessment--planning/',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueEmergencyTitle}
            description={strings.emergencyNeedsDetails}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={rapidResponseRoleProfiles}
                />
                <CatalogueInfoCard
                    type="technicalCompetencyFramework"
                    links={technicalCompetencyFrameworkInfo}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.assessmentCell}
                    links={assessmentCellInfo}
                    description={strings.assessmentCellDetails}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.assessmentAndPlanning}
                    links={assessmentAndPlanningInfo}
                    description={strings.assessmentAndPlanningDetails}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueEmergencyNeedsAssessment';
