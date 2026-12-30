import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/pgi-pgi_01.jpg',
                caption: strings.protectionImageOneCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/pgi-pgi_02.jpg',
                caption: strings.protectionImageTwoCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/pgi-pgi_05.jpg',
                caption: strings.protectionImageThreeCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/pgi-pgi_04.jpg',
                caption: strings.protectionImageFourCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.protectionGenderTitle}
            backLinkTo="surgeCataloguePgi"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.protectionCapacityText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.protectionEmergencyServicesTextOne}</div>
                <div>{strings.protectionEmergencyServicesTextTwo}</div>
                <ul>
                    <li>
                        {strings.protectionEmergencyServicesItemOne}
                    </li>
                    <li>
                        {strings.protectionEmergencyServicesItemTwo}
                    </li>
                    <li>
                        {strings.protectionEmergencyServicesItemThree}
                    </li>
                    <li>
                        {strings.protectionEmergencyServicesItemFour}
                    </li>
                    <li>
                        {strings.protectionEmergencyServicesItemFive}
                    </li>
                    <li>
                        {strings.protectionEmergencyServicesItemSix}
                    </li>
                </ul>
                <div>{strings.protectionStandalone}</div>
                <ul>
                    <li>
                        {strings.protectionStandaloneTextOne}
                    </li>
                    <li>
                        {strings.protectionStandaloneTextTwo}
                    </li>
                    <li>
                        {strings.protectionStandaloneTextThree}
                    </li>
                    <li>
                        {strings.protectionStandaloneTextFour}
                    </li>
                    <li>
                        {strings.protectionStandaloneTextFive}
                    </li>
                    <li>
                        {strings.protectionStandaloneTextSix}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.protectionDesignedForText}</div>
                <ul>
                    <li>
                        {strings.protectionDesignedForTextItemOne}
                    </li>
                    <li>
                        {strings.protectionDesignedForTextItemTwo}
                    </li>
                    <li>
                        {strings.protectionDesignedForTextItemThree}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.protectionTotalValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.protectionCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.protectionStandardComponentsText}</div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCataloguePgiServices';
