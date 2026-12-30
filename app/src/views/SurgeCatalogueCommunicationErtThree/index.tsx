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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_01.jpg',
                caption: strings.communicationErtThreeImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_02.jpg',
                caption: strings.communicationErtThreeImageThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_03.jpg',
                caption: strings.communicationErtThreeImageThree,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.communicationErtThreeTitle}
            backLinkTo="surgeCatalogueCommunication"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetailsSectionOne}</div>
                <ul>
                    <li>{strings.certThreeServiceListItemOne}</li>
                    <li>{strings.certThreeServiceListItemTwo}</li>
                    <li>{strings.certThreeServiceListItemThree}</li>
                    <li>{strings.certThreeServiceListItemFour}</li>
                    <li>{strings.certThreeServiceListItemFive}</li>
                    <li>{strings.certThreeServiceListItemSix}</li>
                    <li>{strings.certThreeServiceListItemSeven}</li>
                    <li>{strings.certThreeServiceListItemEight}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyDetailsSectionOne}</div>
                <div>{strings.emergencyDetailsSectionTwo}</div>
                <ul>
                    <li>{strings.certThreeEmergencyListItemOne}</li>
                    <li>{strings.certThreeEmergencyListItemTwo}</li>
                    <li>{strings.certThreeEmergencyListItemThree}</li>
                    <li>{strings.certThreeEmergencyListItemFour}</li>
                    <li>{strings.certThreeEmergencyListItemFive}</li>
                    <li>{strings.certThreeEmergencyListItemSix}</li>
                    <li>{strings.certThreeEmergencyListItemSeven}</li>
                    <li>{strings.certThreeEmergencyListItemEight}</li>
                    <li>{strings.certThreeEmergencyListItemNine}</li>
                    <li>{strings.certThreeEmergencyListItemTen}</li>
                    <li>{strings.certThreeEmergencyListItemEleven}</li>
                    <li>{strings.certThreeEmergencyListItemTwelve}</li>
                    <li>{strings.certThreeEmergencyListItemThirteen}</li>
                    <li>{strings.certThreeEmergencyListItemFourteen}</li>
                    <li>{strings.certThreeEmergencyListItemFifteen}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.certThreeDesignedForListItemOne}</li>
                    <li>{strings.certThreeDesignedForListItemTwo}</li>
                    <li>{strings.certThreeDesignedForListItemThree}</li>
                    <li>{strings.certThreeDesignedForListItemFour}</li>
                    <li>{strings.certThreeDesignedForListItemFive}</li>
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
                {strings.standardComponentsDetails}
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNationalSocietyValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCommunicationErtThree';
