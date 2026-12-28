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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emergency-clinic_01.jpg',
                caption: strings.healthEruClinicImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emergency-clinic_02.jpg',
                caption: strings.healthEruClinicImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emergency-clinic_03.jpg',
                caption: strings.healthEruClinicImageThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emergency-clinic_05.jpg',
                caption: strings.healthEruClinicImageFour,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.healthEruClinicTitle}
            backLinkTo="surgeCatalogueHealth"
            imageList={imageList}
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
                <ul>
                    <li>
                        {strings.healthEruClinicEmergencyListItemOne}
                    </li>
                    <li>
                        {strings.healthEruClinicEmergencyListItemTwo}
                    </li>
                    <li>
                        {strings.healthEruClinicEmergencyListItemThree}
                    </li>
                    <li>
                        {strings.healthEruClinicEmergencyListItemFour}
                    </li>
                    <li>
                        {strings.healthEruClinicEmergencyListItemFive}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForDetailsSectionOne}</div>
                <ul>
                    <li>
                        {strings.designedForListItemOne}
                    </li>
                    <li>
                        {strings.designedForListItemTwo}
                    </li>
                    <li>
                        {strings.designedForListItemThree}
                    </li>
                </ul>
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
                <ul>
                    <li>
                        <DataDisplay
                            value={strings.opdModuleValue}
                            label={strings.opdModuleValueLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.maternalModuleValue}
                            label={strings.maternalModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.pharmaceuticalModuleValue}
                            label={strings.pharmaceuticalModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.pssModuleValue}
                            label={strings.pssModuleValueLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.storeModuleValue}
                            label={strings.storeModuleValueLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.wasteManagementModuleValue}
                            label={strings.wasteManagementModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.waterTreatmentModuleValue}
                            label={strings.waterTreatmentModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.sanitationModuleValue}
                            label={strings.sanitationModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.infrastructureModuleValue}
                            label={strings.infrastructureModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.powerModuleValue}
                            label={strings.powerModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.administrationModuleValue}
                            label={strings.administrationModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.itModuleValue}
                            label={strings.itModuleLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.vehiclesValue}
                            label={strings.vehiclesLabel}
                            withoutLabelColon
                        />
                    </li>
                    <li>
                        <DataDisplay
                            value={strings.basecampsValue}
                            label={strings.basecampsLabel}
                            withoutLabelColon
                        />
                    </li>
                </ul>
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
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                <ul>
                    <li>
                        {strings.healthEruClinicVariationListItemOne}
                    </li>
                    <li>
                        {strings.healthEruClinicVariationListItemTwo}
                    </li>
                    <li>
                        {strings.healthEruClinicVariationListItemThree}
                    </li>
                    <li>
                        {strings.healthEruClinicVariationListItemFour}
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthEruClinic';
