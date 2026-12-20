import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.healthSurgicalTitle}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetailsSectionOne}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyServicesDetails}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForDetailsSectionOne}</div>
                <div>{strings.designedForDetailsSectionTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.totalPersonnelValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.personnelCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.standardComponentsDetails}</div>
                <DataDisplay
                    value={strings.moduleOneValue}
                    label={strings.moduleOneLabel}
                    withoutLabelColon
                />
                <DataDisplay
                    value={strings.moduleTwoValue}
                    label={strings.moduleTwoLabel}
                    withoutLabelColon
                />
                <DataDisplay
                    value={strings.moduleThreeValue}
                    label={strings.moduleThreeLabel}
                    withoutLabelColon
                />
                <DataDisplay
                    value={strings.moduleFourValue}
                    label={strings.moduleFourLabel}
                    withoutLabelColon
                />
                <DataDisplay
                    value={strings.moduleFiveValue}
                    label={strings.moduleFiveLabel}
                    withoutLabelColon
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNationalSocietyValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                <ul>
                    <li>
                        {strings.healthSurgicalVariationListItemOne}
                    </li>
                    <li>
                        {strings.healthSurgicalVariationListItemTwo}
                    </li>
                    <li>
                        {strings.healthSurgicalVariationListItemThree}
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthEruSurgical';
