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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_01.jpg',
                caption: strings.logisticsEmergencyImageOneCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_02.jpg',
                caption: strings.logisticsEmergencyImageTwoCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_03.jpg',
                caption: strings.logisticsEmergencyImageThreeCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_04.jpg',
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_05.jpg',
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_06.jpg',
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_07.jpg',
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_08.jpg',
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_09.jpg',
                caption: strings.logisticsEmergencyImageNineCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_10.jpg',
                caption: strings.logisticsEmergencyImageTenCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/logs_11.jpg',
                caption: strings.logisticsEmergencyImageElevenCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.logisticsEruTitle}
            backLinkTo="surgeCatalogueLogistics"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.logisticsEmergencyCapacityDescription}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.logisticsEmergencyServicesDescription}</div>
                <ul>
                    <li>{strings.logisticsEmergencyServicesItemOne}</li>
                    <li>{strings.logisticsEmergencyServicesItemThree}</li>
                    <li>{strings.logisticsEmergencyServicesItemFour}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.logisticsPersonnelValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.logisticsPersonnelCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.logisticsStandardCompositionText}</div>
                <ul>
                    <li>{strings.logisticsStandardCompositionTextListOne}</li>
                    <li>{strings.logisticsStandardCompositionTextListTwo}</li>
                    <li>{strings.logisticsStandardCompositionTextListThree}</li>
                    <li>{strings.logisticsStandardCompositionTextListFour}</li>
                    <li>{strings.logisticsStandardCompositionTextListFive}</li>
                    <li>{strings.logisticsStandardCompositionTextListSix}</li>
                    <li>{strings.logisticsStandardCompositionTextListSeven}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.logisticsSpecificationsWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.logisticsSpecificationsVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.logisticsSpecificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.logisticsSpecificationsNSValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueLogisticsEru';
