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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/basecamp-basecamp_01.jpg',
                caption: strings.basecampEruMediumImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/basecamp-basecamp_02.jpg',
                caption: strings.basecampEruMediumImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/basecamp-basecamp_03.jpg',
                caption: strings.basecampEruMediumImageThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/basecamp-basecamp_04.jpg',
                caption: strings.basecampEruMediumImageFour,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/basecamp-basecamp_05.jpg',
                caption: strings.basecampEruMediumImageFive,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.basecampEruMediumTitle}
            backLinkTo="surgeCatalogueBasecamp"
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
                <ul>
                    <li>{strings.basecampEruEmergencyListItemOne}</li>
                    <li>{strings.basecampEruEmergencyListItemTwo}</li>
                    <li>{strings.basecampEruEmergencyListItemThree}</li>
                    <li>{strings.basecampEruEmergencyListItemFour}</li>
                    <li>{strings.basecampEruEmergencyListItemFive}</li>
                    <li>{strings.basecampEruEmergencyListItemSix}</li>
                    <li>{strings.basecampEruEmergencyListItemSeven}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.designedForDetailsSectionOne}</li>
                    <li>{strings.designedForDetailsSectionTwo}</li>
                    <li>{strings.designedForDetailsSectionThree}</li>
                    <li>{strings.designedForDetailsSectionFour}</li>
                    <li>{strings.designedForDetailsSectionFive}</li>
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
                    value={strings.compositionValue}
                />
                <div>{strings.compositionDescription}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <ul>
                    <li>{strings.basecampEruComponentListItemOne}</li>
                    <li>{strings.basecampEruComponentListItemTwo}</li>
                    <li>{strings.basecampEruComponentListItemThree}</li>
                    <li>{strings.basecampEruComponentListItemFour}</li>
                    <li>{strings.basecampEruComponentListItemFive}</li>
                    <li>{strings.basecampEruComponentListItemSix}</li>
                    <li>{strings.basecampEruComponentListItemSeven}</li>
                    <li>{strings.basecampEruComponentListItemEight}</li>
                    <li>{strings.basecampEruComponentListItemNine}</li>
                    <li>{strings.basecampEruComponentListItemTen}</li>
                    <li>{strings.basecampEruComponentListItemEleven}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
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
                <div>{strings.specificationsVariationOnConfigurationText}</div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueBasecampEruMedium';
