import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const clinic: CatalogueLink[] = [
        {
            label: strings.healthServicesEruClinicDetailsLink,
            to: 'surgeCatalogueHealthEruClinic',
        },
    ];

    const hospital: CatalogueLink[] = [
        {
            label: strings.healthServicesEruHospitalTitleLink,
            to: 'surgeCatalogueHealthEruHospital',
        },
    ];

    const surgical: CatalogueLink[] = [
        {
            label: strings.healthServicesEruSurgicalTitleLink,
            to: 'surgeCatalogueHealthEruSurgical',
        },
    ];

    const maternalNewbornClinic: CatalogueLink[] = [
        {
            label: strings.maternalNewbornClinicTitleLink,
            to: 'surgeCatalogueHealthMaternalNewbornClinic',
        },
    ];

    const emergencyClinic: CatalogueLink[] = [
        {
            label: strings.emergencyClinicTitleLink,
            to: 'surgeCatalogueHealthEmergencyClinic',
        },
    ];

    const emergencyCholeraTreatment: CatalogueLink[] = [
        {
            label: strings.emergencyCholeraTreatmentTitleLink,
            to: 'surgeCatalogueHealthEruCholeraTreatment',
        },
    ];

    const healthCCMC: CatalogueLink[] = [
        {
            label: strings.healthCCMCLink,
            to: 'surgeCatalogueHealthCommunityCaseManagementCholera',
        },
    ];

    const healthCBS: CatalogueLink[] = [
        {
            label: strings.healthCBSLink,
            to: 'surgeCatalogueHealthCommunityBasedSurveillance',
        },
    ];

    const healthIPC: CatalogueLink[] = [
        {
            label: strings.healthIPCTitle,
            to: 'surgeCatalogueHealthInfectionPreventionAndControl',
        },
    ];

    const healthBurials: CatalogueLink[] = [
        {
            label: strings.healthBurialsTitle,
            to: 'surgeCatalogueHealthSafeDignifiedBurials',
        },
    ];

    // const healthCCMM: CatalogueLink[] = [
    //     {
    //         label: strings.communityCaseLink,
    //         to: 'surgeCatalogueHealthCommunityManagementMalnutrition',
    //     },
    // ];

    const healthPSS: CatalogueLink[] = [
        {
            label: strings.pssModuleLink,
            to: 'surgeCatalogueHealthEruPsychosocialSupport',
        },
    ];

    const roleProfiles: CatalogueLink[] = [
        {
            label: strings.healthCoordinator,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EUT_voU9qbNMm4qju7cLpSYBHUbqfjOAjqnkE9Tgj2_XKA',
        },
        {
            label: strings.medicalCoordinator,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ed8efoyRbQtHkU6XR5daOuMBxj9n_DqaE_gADCuspNUTmQ',
        },
        {
            label: strings.publicHealthAnalyst,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQAr-ZmOmRooTZr023tipXAEAQ5_l-Vo4rnDBVyVYraedZc',
        },
        {
            label: strings.publicHealthCoordinator,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EQQznuV_sHtGi7HH1PJ96Q0BWaetAeQgBdZlNg9vFsXOhw',
        },
        {
            label: strings.publicHealthOfficer,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EQI_KH-MiBVIiYUuCTZdN0wB3RvRGeSRoUdJtzt1DKK8YA',
        },
        {
            label: strings.safeBurialCoordinator,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EdiLb6_d41JKiiD_TjSNK1kBfVHb_j4F4WDox7lKbxmLxg',
        },
        {
            label: strings.psychoSocialCoordinator,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EXnFbcXuGx9Ji7Po-Krtap8B_FneBhqcx-lq1NZupfZA7Q',
        },
        {
            label: strings.psychoSocialOfficer,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EcVhELHbH-VDv8qHNK_03B4BbEJ-FiAL-TIswYju_mNMUg',
        },
        {
            label: strings.healthInformationManagement,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EXjPQtXpM7tGpAk6QSaMCAkBMQjlA4EVwZRJT1_zPGVKFw',
        },
    ];

    const eruRoleProfiles: CatalogueLink[] = [
        {
            label: strings.eruClinicalCare,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ElDuDGQxA49PmjfwgXVsJUMBxWdRfhpKt8caXnaTF6NdJA',
        },
        {
            label: strings.eruPublicHealth,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EmuhNZ7JWjNHtwmW6cCWrFYBjklsiPNM4vqHc2PYUOIE2w',
        },
        {
            label: strings.eruMHPSSOfficer,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/IQD_n4fIbRorS6PBc5ZVLEAnAZr7DycXkrvUw3j1MlCH8Kg',
        },
    ];

    const frameworkData: CatalogueLink[] = [
        {
            label: strings.technicalCompetencyFrameworkItemOneTitle,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETuQ0_ZUXEhEhG4cNFvlQxMBdgYsR3juNpBsB_O5PY608w',
        },
        {
            label: strings.technicalCompetencyFrameworkItemTwoTitle,
            href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Eb-Q-qToQQxAj6mZZ6RXs74BJXbj1-8PUODAscOIVxVv8g',
        },
    ];

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueHealthTitle}
            description={strings.healthDetails}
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
                    heading={strings.healthERURoleProfiles}
                    links={eruRoleProfiles}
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
                    heading={strings.healthServicesEruClinicTitle}
                    links={clinic}
                    description={strings.healthServicesEruClinicDetails}
                />
                <CatalogueInfoCard
                    heading={strings.healthServicesEruClinicTitle}
                    links={hospital}
                    description={strings.healthServicesEruHospitalDetails}
                />
                <CatalogueInfoCard
                    heading={strings.healthClinical}
                    links={surgical}
                    description={strings.healthServicesEruSurgicalDetails}
                />
                <CatalogueInfoCard
                    heading={strings.healthClinical}
                    links={maternalNewbornClinic}
                    description={strings.maternalNewbornClinicTitleDetails}
                />
                <CatalogueInfoCard
                    heading={strings.healthClinical}
                    links={emergencyClinic}
                    description={strings.emergencyClinicDetails}
                />
                <CatalogueInfoCard
                    heading={strings.healthServicesEruClinicTitle}
                    links={emergencyCholeraTreatment}
                    description={strings.emergencyCholeraTreatmentDetails}
                />
                <CatalogueInfoCard
                    heading={strings.publicHealth}
                    links={healthCCMC}
                />
                <CatalogueInfoCard
                    heading={strings.publicHealth}
                    links={healthCBS}
                />
                <CatalogueInfoCard
                    heading={strings.publicHealth}
                    links={healthIPC}
                />
                <CatalogueInfoCard
                    heading={strings.publicHealth}
                    links={healthBurials}
                />
                <CatalogueInfoCard
                    heading={strings.nonClinicalTitle}
                    links={healthPSS}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealth';
