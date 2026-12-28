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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_01.jpg',
                caption: strings.eruReliefImageCaptionOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_02.jpg',
                caption: strings.eruReliefImageCaptionTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_03.jpg',
                caption: strings.eruReliefImageCaptionThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_04.jpg',
                caption: strings.eruReliefImageCaptionFour,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_05.jpg',
                caption: strings.eruReliefImageCaptionFive,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_06.jpg',
                caption: strings.eruReliefImageCaptionSix,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_07.jpg',
                caption: strings.eruReliefImageCaptionSeven,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_08.jpg',
                caption: strings.eruReliefImageCaptionEight,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_09.jpg',
                caption: strings.eruReliefImageCaptionNine,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/relief-eru_10.jpg',
                caption: strings.eruReliefImageCaptionTen,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.eruReliefTitle}
            backLinkTo="surgeCatalogueRelief"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetails}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyContentOne}</div>
                <ul>
                    <li>{strings.emergencyDetailsOne}</li>
                    <li>{strings.emergencyDetailsTwo}</li>
                    <li>{strings.emergencyDetailsThree}</li>
                    <li>{strings.emergencyDetailsFour}</li>
                </ul>
                <div>{strings.emergencyContentTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForDetails}</div>
                <ul>
                    <li>{strings.designedForOne}</li>
                    <li>{strings.designedForTwo}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.personnelTotalDetail}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.personnelCompositionDetail}
                />
                <div>{strings.personnelContent}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <ul>
                    <li>{strings.standardComponentsDetailsOne}</li>
                    <li>{strings.standardComponentsDetailsTwo}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.specificationsWeightDetails}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.specificationsVolumeDetails}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNSDetails}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueReliefEru';
