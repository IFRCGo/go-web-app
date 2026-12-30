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
                label: strings.catalogueLogisticsSupplyChainCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETRk5roTyxpGu2HPqfkLbpMBbeOkEaT9s9DPYZ51Noy0UQ',
            },
            {
                label: strings.catalogueLogisticsDeputySupplyChainCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EWBCntZoaDNDnXxHgLGqvLQBkHTO2hAV2OLPk4QJNbcYow',
            },
            {
                label: strings.catalogueLogisticsMobilisationOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ea7AHGC3QQJEtSNhELN-PHMBRotlp4b9neev2QX5TQgFPQ',
            },
            {
                label: strings.catalogueLogisticsSupplyERUTeamLeader,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EfcAEr1nBFFNk3QP8ua2jgsBBaDL0_NuHQOFg7BZupd_PA',
            },
            {
                label: strings.catalogueAirOpsOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETM7ujekPvNJoWcbtS6RInABsV_dyosFDLoPWWt_MAUduQ',
            },
            {
                label: strings.catalogueCashLogisticsOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EZpGoAagDcdMg2ZNaMBU490BowF4HzWtRsB7R0ICoTCm0w',
            },
            {
                label: strings.catalogueFleetOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EcGXWeVvcDhHmoN7oNC0_OYB58AaKzD_vCv_-Elio2bn0g',
            },
            {
                label: strings.catalogueLogisticsOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EcO7pbdSG4tFsqiCFfPqs1cBdymaJMSB08kw7QWMyMeIgA',
            },
            {
                label: strings.catalogueMedicalLogisticsOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EfqRwUiHJVFMvhyQyUa9E7ABceClyPx8tsqhMBL9skqDjQ',
            },
            {
                label: strings.cataloguePipelineOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ET-zqWDMVgpAqlviy2ZNXNkBndCVtu0vj2cfFXVbSkc4wA',
            },
            {
                label: strings.catalogueProcurementOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EUKgWdUOCLNAu0qEJmlUdUwBfnrU12iYljd4dB1VCifrLg',
            },
            {
                label: strings.catalogueLogisticsSupplyChainAdminOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EVisch-yFKNFjnr3YyQvsVYBN_lXDoGSsy_WDqT1Gr9_Ww',
            },
            {
                label: strings.catalogueWarehouseOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ERrzk5zy9TNKp6GUOlJqJ0QBhVUFo18-n7sW4MwE5vKDFw',
            },
        ]),
        [strings],
    );

    const technicalCompetency = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLogisticsFramework,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Eb3r3PF2eWpAk_tNLRQwyHoB_zJJRYshXYw9Kd3YSwrNjQ',
            },
        ]),
        [strings],
    );

    const emergencyResponseData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLogisticsLogistic,
                to: 'surgeCatalogueLogisticsEru',
            },
        ]),
        [strings],
    );

    const nationalSocieties = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLogisticsNS,
                to: 'surgeCatalogueLogisticsLpscmNs',
            },
        ]),
        [strings],
    );

    const logisticsStandards = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLogisticsStandardTitle,
                href: 'https://fednet.ifrc.org/en/resources/logistics/logistics-standards-and-tools/lso/',
            },
        ]),
        [strings],
    );

    const standardsProducts = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueLogisticsStandardProductsDetailLink,
                href: 'https://itemscatalogue.redcross.int/',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueLogisticsTitle}
            description={strings.catalogueLogisticsDetail}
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
                    links={technicalCompetency}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="emergencyResponseUnit"
                    links={emergencyResponseData}
                    description={strings.catalogueLogisticsEmergencyDescription}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLogisticsServices}
                    links={nationalSocieties}
                    description={strings.catalogueLogisticsServicesDetail}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.catalogueLogisticsStandard}
                    links={logisticsStandards}
                />
                <CatalogueInfoCard
                    heading={strings.catalogueLogisticsStandardProducts}
                    links={standardsProducts}
                    description={strings.catalogueLogisticsStandardProductsDetail}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueLogistics';
