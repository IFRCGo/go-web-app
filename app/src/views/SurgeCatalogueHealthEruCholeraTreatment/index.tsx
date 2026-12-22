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
            heading={strings.choleraTreatmentHeading}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.choleraDescription}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.choleraEmergencyServicesDescription}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.choleraDesignedForDescription}</div>
                <ul>
                    <li>{strings.choleraDesignedForListItemOne}</li>
                    <li>{strings.choleraDesignedForListItemTwo}</li>
                    <li>{strings.choleraDesignedForListItemThree}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.choleraTotalPersonnelValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.choleraTotalPersonnelCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.choleraStandardComponentsDescription}</div>
                <DataDisplay
                    value={strings.choleraStandardModuleOneValue}
                    label={strings.choleraStandardModuleOneLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleTwoValue}
                    label={strings.choleraStandardModuleTwoLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleThreeValue}
                    label={strings.choleraStandardModuleThreeLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleFourValue}
                    label={strings.choleraStandardModuleFourLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleFiveValue}
                    label={strings.choleraStandardModuleFiveLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleSixValue}
                    label={strings.choleraStandardModuleSixLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleSevenValue}
                    label={strings.choleraStandardModuleSevenLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleEightValue}
                    label={strings.choleraStandardModuleEightLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleNineValue}
                    label={strings.choleraStandardModuleNineLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleTenValue}
                    label={strings.choleraStandardModuleTenLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleElevenValue}
                    label={strings.choleraStandardModuleElevenLabel}
                />
                <DataDisplay
                    value={strings.choleraStandardModuleTwelveValue}
                    label={strings.choleraStandardModuleTwelveLabel}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.choleraSpecificationsValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthEruCholeraTreatment';
