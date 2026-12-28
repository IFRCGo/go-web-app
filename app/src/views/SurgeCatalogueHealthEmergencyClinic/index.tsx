import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const imageList = useMemo(
        () => ([
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-mobile-clinic_01.jpg',
                caption: strings.emergencyClinicMobileDistributing,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-mobile-clinic_02.jpg',
                caption: strings.emergencyClinicMobileClinic,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.emergencyClinicTitle}
            backLinkTo="surgeCatalogueHealth"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.emergencyClinicCapacityDetails}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyClinicServicesDetails}</div>
                <ul>
                    <li>{strings.emergencyClinicEmergencyListItemOne}</li>
                    <li>{strings.emergencyClinicEmergencyListItemTwo}</li>
                    <li>{strings.emergencyClinicEmergencyListItemThree}</li>
                    <li>{strings.emergencyClinicEmergencyListItemFour}</li>
                    <li>{strings.emergencyClinicEmergencyListItemFive}</li>
                </ul>
                <div>
                    {strings.emergencyClinicSectionDescription}
                </div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.emergencyClinicDesignedForDescription}</div>
                <ul>
                    <li>{strings.emergencyClinicDesignedForListOne}</li>
                    <li>{strings.emergencyClinicDesignedForListTwo}</li>
                    <li>{strings.emergencyClinicDesignedForListThree}</li>
                    <li>{strings.emergencyClinicDesignedForListFour}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.emergencyClinicTotalPersonnelValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.emergencyClinicPersonnelCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.emergencyClinicStandardComponentsDetails}</div>
                <DataDisplay
                    value={strings.emergencyClinicModuleOneValue}
                    label={strings.emergencyClinicModuleOneLabel}
                />
                <DataDisplay
                    value={strings.emergencyClinicModuleTwoValue}
                    label={strings.emergencyClinicModuleTwoLabel}
                />
                <DataDisplay
                    value={strings.emergencyClinicModuleThreeValue}
                    label={strings.emergencyClinicModuleThreeLabel}
                />
                <DataDisplay
                    value={strings.emergencyClinicModuleFourValue}
                    label={strings.emergencyClinicModuleFourLabel}
                />
                <DataDisplay
                    value={strings.emergencyClinicModuleFiveValue}
                    label={strings.emergencyClinicModuleFiveLabel}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.emergencyClinicSpecificationsWeightValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthEmergencyClinic';
