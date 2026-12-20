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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cea-cea_01.jpg',
                caption: strings.communityEngagementImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cea-cea_02.jpg',
                caption: strings.communityEngagementImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cea-cea_03.jpg',
                caption: strings.communityEngagementImageThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cea-cea_04.jpg',
                caption: strings.communityEngagementImageFour,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cea-cea_05.jpg',
                caption: strings.communityEngagementImageFive,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.communityEngagementTitle}
            backLinkTo="surgeCatalogueCommunityEngagement"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                {strings.capacityDetailsSectionOne}
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyServicesSectionOne}</div>
                <div>{strings.emergencyServicesSectionTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.ceaDesignedForListItemOne}</li>
                    <li>{strings.ceaDesignedForListItemTwo}</li>
                    <li>{strings.ceaDesignedForListItemThree}</li>
                    <li>{strings.ceaDesignedForListItemFour}</li>
                    <li>{strings.ceaDesignedForListItemFive}</li>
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
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCommunityEngagementRapidResponse';
