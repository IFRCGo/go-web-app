import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { Section } from '@ifrc-go/ui/next';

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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_01.jpg',
                caption: strings.washImageOneCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_02.jpg',
                caption: strings.washImageTwoCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_03.jpg',
                caption: strings.washImageThreeCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_04.jpg',
                caption: strings.washImageFourCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_05.jpg',
                caption: strings.washImageFiveCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_06.jpg',
                caption: strings.washImageSixCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-m15_07.jpg',
                caption: strings.washImageSevenCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.washM15}
            backLinkTo="surgeCatalogueWash"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityOne}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <ul>
                    <li>
                        <div>{strings.emergencyServicesSectionOne}</div>
                    </li>
                    <li>
                        <div>{strings.emergencyServicesSectionTwo}</div>
                    </li>
                    <li>
                        <div>{strings.emergencyServicesSectionThree}</div>
                    </li>
                    <li>
                        <div>{strings.emergencyServicesSectionFour}</div>
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>
                        <div>{strings.designedForItemOneLabel}</div>
                    </li>
                    <li>
                        <div>{strings.designedForItemTwoLabel}</div>
                    </li>
                    <li>
                        <div>{strings.designedForItemThreeLabel}</div>
                    </li>
                    <li>
                        <div>{strings.designedForItemFourLabel}</div>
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
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.specificationWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.specificationVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationNSValue}
                />
            </SurgeCatalogueSection>
            <Section
                heading={strings.variation}
            >
                <div>{strings.variationTextOne}</div>
                <div>{strings.variationTextTwo}</div>
            </Section>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueWashKitM15Eru';
