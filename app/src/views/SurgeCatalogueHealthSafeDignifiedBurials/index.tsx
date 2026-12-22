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
            heading={strings.safeAndDignifiedBurialsTitle}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.healthBurialsDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.healthBurialsEmergencyServicesDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.healthBurialsTotalValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.healthBurialsCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <ul>
                    <li>{strings.healthBurialsStandardComponentsListItemOne}</li>
                    <li>{strings.healthBurialsStandardComponentsListItemTwo}</li>
                    <li>{strings.healthBurialsStandardComponentsListItemThree}</li>
                    <li>{strings.healthBurialsStandardComponentsListItemFour}</li>
                    <li>{strings.healthBurialsStandardComponentsListItemFive}</li>
                    <li>{strings.healthBurialsStandardComponentsListItemSix}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.healthBurialsSpecificationsWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.healthBurialsSpecificationsVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.healthBurialsSpecificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.healthBurialsSpecificationsNsValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                <div>{strings.healthBurialsVariationDescription}</div>
            </SurgeCatalogueSection>

        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthSafeDignifiedBurials';
