import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { Image } from '@ifrc-go/ui/next';

import pyramidImage from '#assets/images/surge-im-pyramid.png';
import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const simsLink = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueIMServicesSimsLink,
                href: 'https://rcrcsims.org/',
            },
        ]),
        [strings],
    );

    const userLibraryLink = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueIMUserLibraryLink,
                href: 'https://go-user-library.ifrc.org/',
            },
        ]),
        [strings],
    );

    const koboToolboxLink = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueIMIFRCToolboxLink,
                href: 'https://www.ifrc.org/ifrc-kobo',
            },
        ]),
        [strings],
    );

    const deepLink = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueIMDEEPLink,
                href: 'https://deephelp.zendesk.com/auth/v2/login/signin?return_to=https%3A%2F%2Fdeephelp.zendesk.com%2Fhc%2Fen-us%2Farticles%2F360041904812-4-DEEP-Using-the-DEEP-Platform-&theme=hc&locale=en-us&brand_id=360000501911&auth_origin=360000501911%2Cfalse%2Ctrue/',
            },
        ]),
        [strings],
    );

    const roleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueIMCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ea_YRhCI_IJHkhISEh5zH2YBCUtMAdWUqiC8JH7g1Jj8AQ',
            },
            {
                label: strings.catalogueIMHumanitarianInformation,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EYUNi8qR395Oq3Ng3SHbsXMBUbS4XdfVw03tECGEb828Nw',
            },
            {
                label: strings.catalogueIMPrimaryData,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EdB7tgvjH5dApy5PcFNZcx0BzGKQJfS2nP-L3CFKRdr5Ow',
            },
            {
                label: strings.catalogueIMMapping,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ER92aBZKBpxHrH61MJf4hLEBxwEnqzfqjLVR7cscPlxDKA',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueIMIM,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EgH4I6LxIMBFtkWGT8ROqegBc1rVqsgiPkxvVy_a-8qKZw',
            },
            {
                label: strings.catalogueIMAssessment,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbmgwMFvUHtFkkc26GZhAo0BIuwI2UWSkrFyehAq7ZfT6g',
            },
        ]),
        [strings],
    );

    const satelliteData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueInformationManagementSatelliteImagery',
            },
        ]),
        [strings],
    );

    const roleData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueInformationManagementRolesResponsibility',
            },
        ]),
        [strings],
    );

    const ifrcRegionalData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueInformationManagementRegionalOfficeSupport',
            },
        ]),
        [strings],
    );

    const ifrcGenevaData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueInformationManagementGenevaSupport',
            },
        ]),
        [strings],
    );

    const compositionData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueInformationManagementComposition',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueIMTitle}
            description={(
                <>
                    <div>{strings.catalogueIMDetailTextOne}</div>
                    <div>{strings.catalogueIMDetailTextTwo}</div>
                    <div>{strings.catalogueIMDetailTextThree}</div>
                    <div>{strings.catalogueIMDetailTextFour}</div>
                    <Image
                        src={pyramidImage}
                        alt="Information Management"
                    />
                </>
            )}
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
                    heading={strings.catalogueIMServicesSims}
                    links={simsLink}
                    description={strings.catalogueIMServicesDetails}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMServicesSatelliteImagery}
                    links={satelliteData}
                    description={strings.catalogueIMServicesSatelliteImageryDescription}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.catalogueIMRole}
                    links={roleData}
                    description={strings.catalogueIMRoleDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMRegionalOffice}
                    links={ifrcRegionalData}
                    description={strings.catalogueIMRegionalOfficeDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMIFRCGeneva}
                    links={ifrcGenevaData}
                    description={strings.catalogueIMIFRCGenevaDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMComposition}
                    links={compositionData}
                    description={strings.catalogueIMCompositionDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMUserLibrary}
                    links={userLibraryLink}
                    description={strings.catalogueIMUserLibraryDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMIFRCToolbox}
                    links={koboToolboxLink}
                    description={strings.catalogueIMIFRCToolboxDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueIMDEEP}
                    links={deepLink}
                    description={strings.catalogueIMDeepDescription}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueInformationManagement';
