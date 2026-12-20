import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';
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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-sct_01.jpg',
                caption: strings.shelterImageOneCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-sct_02.jpg',
                caption: strings.shelterImageTwoCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-sct_03.jpg',
                caption: strings.shelterImageThreeCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/shelter-sct_04.jpg',
                caption: strings.shelterImageFourCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.shelterCoordinator}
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
                <DataDisplay
                    label={strings.designedForItemOneLabel}
                    value={strings.designedForItemOneValue}
                />
                <DataDisplay
                    label={strings.designedForItemTwoLabel}
                    value={strings.designedForItemTwoValue}
                />
                <DataDisplay
                    label={strings.designedForItemThreeLabel}
                    value={strings.designedForItemThreeValue}
                />
                <DataDisplay
                    label={strings.designedForItemFourLabel}
                    value={strings.designedForItemFourValue}
                />
                <DataDisplay
                    label={strings.designedForItemFiveLabel}
                    value={strings.designedForItemFiveValue}
                />
                <DataDisplay
                    label={strings.designedForItemSixLabel}
                    value={strings.designedForItemSixValue}
                />
                <DataDisplay
                    label={strings.designedForItemSevenLabel}
                    value={strings.designedForItemSevenValue}
                />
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
                        <Link
                            href="https://sheltercluster.org/"
                        >
                            {strings.additionalResourcesGlobal}
                        </Link>
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesShelter,
                            {
                                link: (
                                    <Link
                                        href="https://sheltercluster.org/about-us/pages/shelter-coordination-team"
                                    >
                                        {strings.additionalResourcesTeam}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesMaster,
                            {
                                link: (
                                    <Link
                                        href="https://sheltercluster.org/global-shelter-cluster/pages/humanitarian-shelter-coordination-master-level-short-course"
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
                                        href="https://sheltercluster.org/resources/pages/more-just-roof"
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
                                        href="https://buildingabetterresponse.org/"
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

Component.displayName = 'SurgeCatalogueShelterCoordinatorTeam';
