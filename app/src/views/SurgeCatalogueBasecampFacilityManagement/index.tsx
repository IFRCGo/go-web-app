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
            heading={strings.basecampFacilityManagementTitle}
            backLinkTo="surgeCatalogueBasecamp"
        >
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <ul>
                    <li>{strings.basecampEruEmergencyListItemOne}</li>
                    <li>{strings.basecampEruEmergencyListItemTwo}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.designedForDetailsSectionOne}</li>
                    <li>{strings.designedForDetailsSectionTwo}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                {strings.personnelDetails}
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                {strings.standardComponentsDetails}
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.specificationsWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.specificationsVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNationalSocietyValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueBasecampFacilityManagement';
