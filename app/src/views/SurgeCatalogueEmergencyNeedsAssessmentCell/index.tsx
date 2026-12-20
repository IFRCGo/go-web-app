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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/assessment-cell_01.jpg',
                caption: strings.assessmentCellImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/assessment-cell_02.jpg',
                caption: strings.assessmentCellImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/assessment-cell_03.jpg',
                caption: strings.assessmentCellImageThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/assessment-cell_04.jpg',
                caption: strings.assessmentCellImageFour,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.assessmentCellTitle}
            backLinkTo="surgeCatalogueEmergencyNeedsAssessment"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetailsSectionOne}</div>
                <div>{strings.capacityDetailsSectionTwo}</div>
                <div>{strings.capacityDetailsSectionThree}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                {strings.supportTo}
                <ul>
                    <li>{strings.assessmentEmergencyListItemOne}</li>
                    <li>{strings.assessmentEmergencyListItemTwo}</li>
                    <li>{strings.assessmentEmergencyListItemThree}</li>
                    <li>{strings.assessmentEmergencyListItemFour}</li>
                    <li>{strings.assessmentEmergencyListItemFive}</li>
                    <li>{strings.assessmentEmergencyListItemSix}</li>
                    <li>{strings.assessmentEmergencyListItemSeven}</li>
                    <li>{strings.assessmentEmergencyListItemEight}</li>
                    <li>{strings.assessmentEmergencyListItemNine}</li>
                    <li>{strings.assessmentEmergencyListItemTen}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForDetailsSectionOne}</div>
                <div>{strings.designedForDetailsSectionTwo}</div>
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
                    value={strings.compositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                {strings.variationOnConfigurationDetails}
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueEmergencyNeedsAssessmentCell';
