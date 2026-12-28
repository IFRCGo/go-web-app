import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// healthEruHospitalImageThree is removed due to a non-appropriate one
// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const imageList = useMemo(
        () => ([
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emt2_01.jpg',
                caption: strings.healthEruHospitalImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emt2_02.jpg',
                caption: strings.healthEruHospitalImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emt2_04.jpg',
                caption: strings.healthEruHospitalImageFour,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emt2_05.jpg',
                caption: strings.healthEruHospitalImageFive,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-emt2_06.jpg',
                caption: strings.healthEruHospitalImageSix,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.healthEruHospitalTitle}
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
                        {strings.healthEruHospitalEmergencyListItemOne}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemTwo}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemThree}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemFour}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemFive}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemSix}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemSeven}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemEight}
                    </li>
                    <li>
                        {strings.healthEruHospitalEmergencyListItemNine}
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
                <DataDisplay
                    value={strings.moduleSixValue}
                    label={strings.moduleSixLabel}
                    withoutLabelColon
                />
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
                        {strings.healthEruHospitalVariationListItemOne}
                    </li>
                    <li>
                        {strings.healthEruHospitalVariationListItemTwo}
                    </li>
                    <li>
                        {strings.healthEruHospitalVariationListItemThree}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <ul>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesListItemOne,
                            {
                                link: (
                                    <Link
                                        href="https://rodekors.service-now.com/drm?id=hb_catalog&handbook=e3cabf24db361810d40e16f35b9619c7"
                                    >
                                        {strings.additionalResourcesListItemOneLink}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesListItemTwo,
                            {
                                link: (
                                    <Link
                                        href="https://www.youtube.com/watch?v=TIW6nf-MPb0"
                                    >
                                        {strings.additionalResourcesListItemTwoLink}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthEruHospital';
