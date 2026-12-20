import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const roleProfiles: CatalogueLink[] = [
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
    ];

    const frameworkData: CatalogueLink[] = [
        {
            label: strings.technicalWash,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Efan8Jv59RBLsNVfYvdCQTUBiG3ddAPkJkwxQq1PYyrlXw',
        },
    ];

    const equipmentKit1Data: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentOneLink,
            to: 'surgeCatalogueWashKit2',
        },
    ];

    const equipmentKit5Data: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentFive,
            to: 'surgeCatalogueWashKit5',
        },
    ];

    const equipmentM15Data: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentM15Link,
            to: 'surgeCatalogueWashKitM15Eru',
        },
    ];

    const equipmentM20Data: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentM20Link,
            to: 'surgeCatalogueWashKitMsm20Eru',
        },
    ];

    const equipmentM40Data: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentM40Link,
            to: 'surgeCatalogueWashKitM40Eru',
        },
    ];

    const equipmentSupplyData: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentWaterSupplyLink,
            to: 'surgeCatalogueWashWaterSupplyRehabilitation',
        },
    ];

    const equipmentTreatmentData: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentWaterTreatmentLink,
            to: 'surgeCatalogueWashHwts',
        },
    ];

    const equipmentSludgeData: CatalogueLink[] = [
        {
            label: strings.technicalEquipmentWaterSludgeLink,
            to: 'surgeCatalogueWashSludge',
        },
    ];

    const additionalData: CatalogueLink[] = [
        {
            label: strings.learnMore,
            href: 'https://wash.ifrc.org/',
        },
    ];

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
