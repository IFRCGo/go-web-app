import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const certOne = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueCommunicationErtOne',
            },
        ]),
        [strings],
    );

    const certTwo = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueCommunicationErtTwo',
            },
        ]),
        [strings],
    );

    const certThree = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                to: 'surgeCatalogueCommunicationErtThree',
            },
        ]),
        [strings],
    );

    const roleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.communicationCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbAlam4vsydNjvuNJmy3EPkBuCeRgBZz7vnk_nipfrHFsw',
            },
            {
                label: strings.communicationTeamLeader,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ef561fqNVm9Bh1w9i7LLBfcBk7WIkZA4YwHBXehXSoyE3g',
            },
            {
                label: strings.communicationOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EZiWRknC3m5GmDsFMB1u-QwBz2A7qBFMCD6mvn6m4rStUA',
            },
            {
                label: strings.communicationAudioVisualOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EWNylwoAPp1Hm48-MqA3_YEBmlfuxMgBf7NRSGVSMd51lA',
            },
            {
                label: strings.communicationPhotographer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EVtNMghwDthPi7juFr_s-dQBqouRL8aZ8PyHY8bvN09oWQ',
            },
            {
                label: strings.communicationVideographer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ee33uW7nBMFFrME7ECn5rDcBhaztPNu92KAV2jL_asDjkg',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalCompetencyFrameworkItemTitle,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EeWVVZqp8-9Evr8GxSrsrBgBeU_aXT-B9hX8O-nS3fIL1g',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueCommunicationTitle}
            description={strings.communicationDetails}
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
                    links={certOne}
                    description={strings.certOneDetails}
                />
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={certTwo}
                    description={strings.certTwoDetails}
                />
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={certThree}
                    description={strings.certThreeDetails}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCommunication';
