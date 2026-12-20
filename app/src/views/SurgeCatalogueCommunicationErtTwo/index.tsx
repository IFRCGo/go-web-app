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
                caption: strings.communicationErtTwoImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_02.jpg',
                caption: strings.communicationErtTwoImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_03.jpg',
                caption: strings.communicationErtTwoImageThree,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.communicationErtTwoTitle}
            backLinkTo="surgeCatalogueCommunication"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetailsSectionOne}</div>
                <ul>
                    <li>
                        {strings.certTwoServiceListItemOne}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemTwo}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemThree}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemFour}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemFive}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemSix}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemSeven}
                    </li>
                    <li>
                        {strings.certTwoServiceListItemEight}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyDetailsSectionOne}</div>
                <div>{strings.emergencyDetailsSectionTwo}</div>
                <ul>
                    <li>
                        {strings.certTwoEmergencyListItemOne}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemTwo}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemThree}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemFour}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemFive}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemSix}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemSeven}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemEight}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemNine}
                    </li>
                    <li>
                        {strings.certTwoEmergencyListItemTen}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>
                        {strings.certTwoDesignedForListItemOne}
                    </li>
                    <li>
                        {strings.certTwoDesignedForListItemTwo}
                    </li>
                    <li>
                        {strings.certTwoDesignedForListItemThree}
                    </li>
                    <li>
                        {strings.certTwoDesignedForListItemFour}
                    </li>
                    <li>
                        {strings.certTwoDesignedForListItemFive}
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

Component.displayName = 'SurgeCatalogueCommunicationErtTwo';
