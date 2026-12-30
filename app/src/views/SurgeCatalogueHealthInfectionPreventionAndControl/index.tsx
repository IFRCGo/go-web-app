import { useTranslation } from '@ifrc-go/ui/hooks';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.infectionPreventionAndControlTitle}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.healthIPCDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.healthIPCEmergencyServicesDetail1}</div>
                <div>
                    <ul>
                        <li>{strings.healthIPCEmergencyServicesDetail2}</li>
                        <li>{strings.healthIPCEmergencyServicesDetail3}</li>
                        <li>{strings.healthIPCEmergencyServicesDetail4}</li>
                        <li>{strings.healthIPCEmergencyServicesDetail5}</li>
                        <li>{strings.healthIPCEmergencyServicesDetail6}</li>
                    </ul>
                </div>
                <div>{strings.healthIPCEmergencyServicesDetail7}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.healthIPCDesignedForDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.healthIPCTotalValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.healthIPCCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <ul>
                    <li>{strings.healthIPCStandardComponentsListItemOne}</li>
                    <li>{strings.healthIPCStandardComponentsListItemTwo}</li>
                    <li>{strings.healthIPCStandardComponentsListItemThree}</li>
                    <li>{strings.healthIPCStandardComponentsListItemFour}</li>
                    <li>{strings.healthIPCStandardComponentsListItemFive}</li>
                    <li>{strings.healthIPCStandardComponentsListItemSix}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.healthIPCSpecificationsWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.healthIPCSpecificationsVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.healthIPCSpecificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.healthIPCSpecificationsNsValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                <div>{strings.healthIPCVariationDescription}</div>
            </SurgeCatalogueSection>

        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthInfectionPreventionAndControl';
