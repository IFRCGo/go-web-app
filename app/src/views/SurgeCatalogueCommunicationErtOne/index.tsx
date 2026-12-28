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
                caption: strings.communicationErtOneImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_02.jpg',
                caption: strings.communicationErtOneImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/comms-comms_03.jpg',
                caption: strings.communicationErtOneImageThree,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.communicationErtOneTitle}
            backLinkTo="surgeCatalogueCommunication"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetailsSectionOne}</div>
                <ul>
                    <li>{strings.certOneServiceListItemOne}</li>
                    <li>{strings.certOneServiceListItemTwo}</li>
                    <li>{strings.certOneServiceListItemThree}</li>
                    <li>{strings.certOneServiceListItemFour}</li>
                    <li>{strings.certOneServiceListItemFive}</li>
                    <li>{strings.certOneServiceListItemSix}</li>
                    <li>{strings.certOneServiceListItemSeven}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyDetailsSectionOne}</div>
                <div>{strings.emergencyDetailsSectionTwo}</div>
                <ul>
                    <li>{strings.certOneEmergencyListItemOne}</li>
                    <li>{strings.certOneEmergencyListItemTwo}</li>
                    <li>{strings.certOneEmergencyListItemThree}</li>
                    <li>{strings.certOneEmergencyListItemFour}</li>
                    <li>{strings.certOneEmergencyListItemFive}</li>
                    <li>{strings.certOneEmergencyListItemSix}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.certOneDesignedForListItemOne}</li>
                    <li>{strings.certOneDesignedForListItemTwo}</li>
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

Component.displayName = 'SurgeCatalogueCommunicationErtOne';
