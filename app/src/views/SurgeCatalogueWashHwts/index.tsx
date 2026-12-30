import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Section,
} from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.waterTreatment}
            backLinkTo="surgeCatalogueWash"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.washCapacityTextOne}</div>
                <div>{strings.washCapacityTextTwo}</div>
                <div>{strings.washCapacityTextThree}</div>
                <div>{strings.washCapacityTextFour}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyServicesDetail}</div>
                <ul>
                    <li>{strings.emergencyServicesSectionOne}</li>
                    <li>{strings.emergencyServicesSectionTwo}</li>
                    <li>{strings.emergencyServicesSectionThree}</li>
                    <li>{strings.emergencyServicesSectionFour}</li>
                    <li>{strings.emergencyServicesSectionFive}</li>
                    <li>{strings.emergencyServicesSectionSix}</li>
                </ul>
                <div>{strings.emergencyServicesDescription}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForItemOne}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.totalPersonnelValue}
                />
                <DataDisplay
                    label={strings.personnelCompositionLabel}
                    value={(
                        <ul>
                            <li>{strings.personnelCompositionValueOneItem}</li>
                            <li>{strings.personnelCompositionValueTwoItem}</li>
                            <li>{strings.personnelCompositionValueThreeItem}</li>
                            <li>{strings.personnelCompositionValueFourItem}</li>
                            <li>{strings.personnelCompositionValueFiveItem}</li>
                            <li>{strings.personnelCompositionValueSixItem}</li>
                        </ul>
                    )}
                />
            </SurgeCatalogueSection>
            <Section
                heading={strings.standardComponent}
            >
                <ul>
                    <li>{strings.standardComponentItemOne}</li>
                    <li>{strings.standardComponentItemTwo}</li>
                    <li>{strings.standardComponentItemThree}</li>
                    <li>{strings.standardComponentItemFour}</li>
                    <li>{strings.standardComponentItemFive}</li>
                    <li>{strings.standardComponentItemSix}</li>
                    <li>{strings.standardComponentItemSeven}</li>
                    <li>{strings.standardComponentItemEight}</li>
                    <li>{strings.standardComponentItemNine}</li>
                    <li>{strings.standardComponentItemTen}</li>
                    <li>{strings.standardComponentItemEleven}</li>
                    <li>{strings.standardComponentItemTwelve}</li>
                </ul>
            </Section>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.specificationWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.specificationVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationNSValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <div>{strings.additionalResourcesNorCross}</div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueWashHwts';
