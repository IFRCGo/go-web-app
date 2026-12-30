import { Outlet } from 'react-router-dom';
import {
    AnalysisIcon,
    BasecampIcon,
    CashTransferIcon,
    CivilMilitaryCoordinationIcon,
    CoordinatedAssessementIcon,
    DisasterRiskReductionIcon,
    DroneTwoIcon,
    EditLineTwoIcon,
    EmergencyTelecommunicationsIcon,
    GreenResponseIcon,
    GroupIcon,
    HealthIcon,
    HumanResourcesIcon,
    LawIcon,
    LivelihoodIcon,
    LogisticsIcon,
    MigrationIcon,
    MonitoringIcon,
    NationalSocietyDevelopmentIcon,
    NonFoodItemsIcon,
    PartnershipIcon,
    PreparednessIcon,
    ProtectionIcon,
    PublicInformationIcon,
    RecoveryIcon,
    RisksIcon,
    SafetyAndSecurityIcon,
    ShelterIcon,
    ShieldCrossFillIcon,
    StaffHealthIcon,
    WaterSanitationAndHygieneIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    NavigationTabList,
    TabPage,
} from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <TabPage>
            <ListView
                layout="grid"
                spacing="xl"
                layoutOptions={{ sidebar: { position: 'start', size: 'md' } }}
            >
                <NavigationTabList
                    ariaLabel={strings.catalogueNavigationLabel}
                    variant="vertical"
                >
                    <NavigationTab
                        to="surgeCatalogueOverview"
                    >
                        {strings.catalogueServiceOverview}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueAdministration"
                        parentRoute
                        before={<EditLineTwoIcon />}
                    >
                        {strings.catalogueAdministration}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueCash"
                        parentRoute
                        before={<CashTransferIcon />}
                    >
                        {strings.catalogueCash}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherCivilMilitaryRelations"
                        parentRoute
                        before={<CivilMilitaryCoordinationIcon />}
                    >
                        {strings.catalogueCMR}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueCommunication"
                        parentRoute
                        before={<PublicInformationIcon />}
                    >
                        {strings.catalogueCommunication}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueCommunityEngagement"
                        parentRoute
                        before={<PartnershipIcon />}
                    >
                        {strings.catalogueCommunityEngagement}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueInformationTechnology"
                        parentRoute
                        before={<EmergencyTelecommunicationsIcon />}
                    >
                        {strings.catalogueDigitalSystems}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherDisasterRiskReduction"
                        parentRoute
                        before={<DisasterRiskReductionIcon />}
                    >
                        {strings.catalogueDDR}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherUAV"
                        parentRoute
                        before={<DroneTwoIcon />}
                    >
                        {strings.catalogueUAV}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueEmergencyNeedsAssessment"
                        parentRoute
                        before={<CoordinatedAssessementIcon />}
                    >
                        {strings.catalogueEmergency}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherGreenResponse"
                        parentRoute
                        before={<GreenResponseIcon />}
                    >
                        {strings.catalogueGR}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueHealth"
                        parentRoute
                        before={<HealthIcon />}
                    >
                        {strings.catalogueHealth}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherHumanitarianDiplomacy"
                        parentRoute
                        before={<ShieldCrossFillIcon />}
                    >
                        {strings.catalogueHD}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherHumanResources"
                        parentRoute
                        before={<HumanResourcesIcon />}
                    >
                        {strings.catalogueHR}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueInformationManagement"
                        parentRoute
                        before={<AnalysisIcon />}
                    >
                        {strings.catalogueInformationManagement}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherInternationalDisasterResponseLaw"
                        parentRoute
                        before={<LawIcon />}
                    >
                        {strings.catalogueIDRL}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueLivelihood"
                        parentRoute
                        before={<LivelihoodIcon />}
                    >
                        {strings.catalogueLivelihoodsAndBasicNeeds}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueLogistics"
                        parentRoute
                        before={<LogisticsIcon />}
                    >
                        {strings.catalogueLogistics}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherMigration"
                        parentRoute
                        before={<MigrationIcon />}
                    >
                        {strings.catalogueMigration}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherNationalSocietyDevelopment"
                        parentRoute
                        before={<NationalSocietyDevelopmentIcon />}
                    >
                        {strings.catalogueNSD}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOperationsManagement"
                        parentRoute
                        before={<GroupIcon />}
                    >
                        {strings.catalogueOperations}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueBasecamp"
                        parentRoute
                        before={<BasecampIcon />}
                    >
                        {strings.catalogueBasecamp}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCataloguePmer"
                        parentRoute
                        before={<MonitoringIcon />}
                    >
                        {strings.cataloguePMER}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherPreparednessEffectiveResponse"
                        parentRoute
                        before={<PreparednessIcon />}
                    >
                        {strings.cataloguePER}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCataloguePgi"
                        parentRoute
                        before={<ProtectionIcon />}
                    >
                        {strings.catalogueProtection}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherRecovery"
                        parentRoute
                        before={<RecoveryIcon />}
                    >
                        {strings.catalogueRecovery}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueRelief"
                        parentRoute
                        before={<NonFoodItemsIcon />}
                    >
                        {strings.catalogueRelief}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueRiskManagement"
                        parentRoute
                        before={<RisksIcon />}
                    >
                        {strings.catalogueRiskManagement}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueSecurity"
                        parentRoute
                        before={<SafetyAndSecurityIcon />}
                    >
                        {strings.catalogueSecurity}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueShelter"
                        parentRoute
                        before={<ShelterIcon />}
                    >
                        {strings.catalogueShelter}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueStaffHealth"
                        parentRoute
                        before={<StaffHealthIcon />}
                    >
                        {strings.catalogueStaffHealth}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueOtherStrategicPartnershipsResourceMobilisation"
                        parentRoute
                        before={<PartnershipIcon />}
                    >
                        {strings.catalogueSPRD}
                    </NavigationTab>
                    <NavigationTab
                        to="surgeCatalogueWash"
                        parentRoute
                        before={<WaterSanitationAndHygieneIcon />}
                    >
                        {strings.catalogueWater}
                    </NavigationTab>
                </NavigationTabList>
                <Outlet />
            </ListView>
        </TabPage>
    );
}

Component.displayName = 'SurgeCatalogue';
