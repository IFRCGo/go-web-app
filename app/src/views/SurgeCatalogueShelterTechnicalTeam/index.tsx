import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const imageList = useMemo(
        () => ([
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_01.jpg',
                caption: strings.shelterImageOneCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_06.jpg',
                caption: strings.shelterImageTwoCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_07.jpg',
                caption: strings.shelterImageThreeCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_08.jpg',
                caption: strings.shelterImageFourCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_12.jpg',
                caption: strings.shelterImageFiveCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_14.jpg',
                caption: strings.shelterImageSixCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_16.jpg',
                caption: strings.shelterImageSevenCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_17.jpg',
                caption: strings.shelterImageEightCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_23.jpg',
                caption: strings.shelterImageNineCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-stt_24.jpg',
                caption: strings.shelterImageTenCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.shelterTechnical}
            backLinkTo="surgeCatalogueShelter"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.shelterCapacityTextOne}</div>
                <div>{strings.shelterCapacityTextTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyServicesSectionOne}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.designedForItemOneLabel}</li>
                    <li>{strings.designedForItemTwoLabel}</li>
                    <li>{strings.designedForItemThreeLabel}</li>
                    <li>{strings.designedForItemFourLabel}</li>
                    <li>{strings.designedForItemFiveLabel}</li>
                    <li>{strings.designedForItemSixLabel}</li>
                    <li>{strings.designedForItemSevenLabel}</li>
                    <li>{strings.designedForItemEightLabel}</li>
                    <li>{strings.designedForItemNineLabel}</li>
                    <li>{strings.designedForItemTenLabel}</li>
                    <li>{strings.designedForItemElevenLabel}</li>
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
                    type="nationalSocieties"
                    value={strings.specificationValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <ul>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesIFRC,
                            {
                                link: (
                                    <Link
                                        href="https://www.ifrc.org/our-work/disasters-climate-and-crises/shelter-and-settlements"
                                    >
                                        {strings.additionalResourcesGlobal}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/disasters/shelter/"
                        >
                            {strings.additionalResourcesFednet}
                        </Link>
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesMaster,
                            {
                                link: (
                                    <Link
                                        href="https://itemscatalogue.redcross.int/relief--4/shelter-and-construction-materials--23.aspx"
                                    >
                                        {strings.additionalResourcesHumanitarian}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesSelf,
                            {
                                link: (
                                    <Link
                                        href="https://www.ifrc.org/media/48901"
                                    >
                                        {strings.additionalResourcesProgramming}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesCoordination,
                            {
                                link: (
                                    <Link
                                        href="https://ifrc.csod.com/ui/lms-learning-details/app/course/6bcddb4f-0e33-471c-93fb-281764be8092"
                                    >
                                        {strings.additionalResourcesCoordinationLink}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueShelterTechnicalTeam';
