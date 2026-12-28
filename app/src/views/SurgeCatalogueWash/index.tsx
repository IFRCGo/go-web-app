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
                label: strings.washCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ea1oxcI_tcdGqisMk7IDnawBRBn5eDX9kKbW8ciNO6AgHw',
            },
            {
                label: strings.washOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EftnI72a0LtPqfT6ukpqEv8Bqi8DN83FTw9oFXhYIkC1EA',
            },
            {
                label: strings.washOfficerPromotion,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EaOPwYRaFehOmcfw5Tnaq5MBppJ1wZ7VwkxeRjN-G0-DKA',
            },
            {
                label: strings.washOfficerSanitation,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EWM7iFH2papCtEWNJZtHZaQB44rAuE8d6l3M8G4_BmCGiw',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalWash,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Efan8Jv59RBLsNVfYvdCQTUBiG3ddAPkJkwxQq1PYyrlXw',
            },
        ]),
        [strings],
    );

    const equipmentKit1Data = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentOneLink,
                to: 'surgeCatalogueWashKit2',
            },
        ]),
        [strings],
    );

    const equipmentKit5Data = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentFive,
                to: 'surgeCatalogueWashKit5',
            },
        ]),
        [strings],
    );

    const equipmentM15Data = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentM15Link,
                to: 'surgeCatalogueWashKitM15Eru',
            },
        ]),
        [strings],
    );

    const equipmentM20Data = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentM20Link,
                to: 'surgeCatalogueWashKitMsm20Eru',
            },
        ]),
        [strings],
    );

    const equipmentM40Data = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentM40Link,
                to: 'surgeCatalogueWashKitM40Eru',
            },
        ]),
        [strings],
    );

    const equipmentSupplyData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentWaterSupplyLink,
                to: 'surgeCatalogueWashWaterSupplyRehabilitation',
            },
        ]),
        [strings],
    );

    const equipmentTreatmentData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentWaterTreatmentLink,
                to: 'surgeCatalogueWashHwts',
            },
        ]),
        [strings],
    );

    const equipmentSludgeData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalEquipmentWaterSludgeLink,
                to: 'surgeCatalogueWashSludge',
            },
        ]),
        [strings],
    );

    const additionalData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.learnMore,
                href: 'https://wash.ifrc.org/',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueWaterTitle}
            description={strings.catalogueWaterDescription}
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
                    heading={strings.technicalEquipmentOne}
                    links={equipmentKit1Data}
                    description={strings.technicalEquipmentOneDetail}
                />
                <CatalogueInfoCard
                    heading={strings.technicalEquipmentOne}
                    links={equipmentKit5Data}
                    description={strings.technicalEquipmentFiveDetail}
                />
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={equipmentM15Data}
                    description={strings.technicalEquipmentM15Detail}
                />
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={equipmentM20Data}
                    description={strings.technicalERUM20Detail}
                />
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={equipmentM40Data}
                    description={strings.technicalERUM40Detail}
                />
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={equipmentSupplyData}
                    description={strings.technicalWaterSupplyDetail}
                />
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={equipmentTreatmentData}
                    description={strings.technicalWaterTreatmentDetail}
                />
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={equipmentSludgeData}
                    description={strings.technicalWaterSludgeDetail}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.additionWashPortal}
                    links={additionalData}
                    description={strings.additionWashPortalDetail}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueWash';
