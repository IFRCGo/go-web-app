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
            heading={strings.healthPSSTitle}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.healthPSSCapacityDetailOne}</div>
                <div>{strings.healthPSSCapacityDetailTwo}</div>
                <ul>
                    <li>{strings.healthPSSCapacityListOne}</li>
                    <li>{strings.healthPSSCapacityListTwo}</li>
                    <li>{strings.healthPSSCapacityListThree}</li>
                    <li>{strings.healthPSSCapacityListFour}</li>
                    <li>{strings.healthPSSCapacityListFive}</li>
                    <li>{strings.healthPSSCapacityListSix}</li>
                    <li>{strings.healthPSSCapacityListSeven}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.healthPSSDesignedForDetailOne}</div>
                <div>{strings.healthPSSDesignedForDetailTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.healthPSSPersonnelTotalValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.healthPSSPersonnelCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.healthPSSStandardComponentsDetailOne}</div>
                <ul>
                    <li>{strings.healthPSSStandardComponentsItemOne}</li>
                    <li>{strings.healthPSSStandardComponentsItemTwo}</li>
                </ul>
                <div>{strings.healthPSSStandardComponentsDetailTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.healthPSSSpecificationsNsValue}
                />
            </SurgeCatalogueSection>

            <SurgeCatalogueSection
                type="additionalResources"
            >
                {strings.healthPSSAdditionalResourcesLink}
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthEruPsychosocialSupport';
