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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/livelihoods-basic-needs_01.jpg',
                caption: strings.livelihoodImageOneCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/livelihoods-basic-needs_02.jpg',
                caption: strings.livelihoodImageTwoCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/livelihoods-basic-needs_03.jpg',
                caption: strings.livelihoodImageThreeCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/livelihoods-basic-needs_04.jpg',
                caption: strings.livelihoodImageFourCaption,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/livelihoods-basic-needs_05.jpg',
                caption: strings.livelihoodImageFiveCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.livelihoodServicesTitle}
            backLinkTo="surgeCatalogueLivelihood"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.livelihoodCapacityTextOne}</div>
                <div>
                    {resolveToComponent(
                        strings.livelihoodCapacityTextTwo,
                        {
                            link: (
                                <Link
                                    href="https://www.livelihoodscentre.org/"
                                    variant="underline"
                                >
                                    {strings.livelihoodLink}
                                </Link>
                            ),
                            livelihoodLink: (
                                <Link
                                    href="https://www.livelihoodscentre.org/-/inundaciones-en-la-region-sur-de-paragu-1"
                                    variant="underline"
                                >
                                    {strings.livelihoodWhatLink}
                                </Link>
                            ),
                        },
                    )}
                </div>
                <div>{strings.livelihoodCapacityTextThree}</div>
                <div>
                    {resolveToComponent(
                        strings.livelihoodCapacityTextFour,
                        {
                            link: (
                                <Link
                                    href="mailto:livelihoods@cruzroja.es"
                                    variant="underline"
                                >
                                    {strings.livelihoodEmailLink}
                                </Link>
                            ),
                        },
                    )}
                </div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.livelihoodEmergencyServicesTextOne}</div>
                <div>{strings.livelihoodEmergencyServicesTextTwo}</div>
                <div>{strings.livelihoodEmergencyServicesTextThree}</div>
                <div>{strings.livelihoodEmergencyServicesTextFour}</div>
                <div>{strings.livelihoodEmergencyServicesTextFive}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.livelihoodDesignedForTextOne}</div>
                <ul>
                    <li>{strings.livelihoodDesignedForTextOneItemOne}</li>
                    <li>{strings.livelihoodDesignedForTextOneItemTwo}</li>
                    <li>{strings.livelihoodDesignedForTextOneItemThree}</li>
                    <li>{strings.livelihoodDesignedForTextOneItemFour}</li>
                </ul>
                <div>{strings.livelihoodDesignedForTextTwo}</div>
                <div>{strings.livelihoodDesignedForTextThree}</div>
                <div>{strings.livelihoodDesignedForTextFour}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <div>{strings.livelihoodPersonnelTextOne}</div>
                <ul>
                    <li>{strings.livelihoodPersonnelTextOneListOne}</li>
                    <li>{strings.livelihoodPersonnelTextOneListTwo}</li>
                </ul>
                <div>{strings.livelihoodPersonnelTextTwo}</div>
                <div>{strings.livelihoodPersonnelTextThree}</div>
                <div>{strings.livelihoodPersonnelTextFour}</div>
                <ul>
                    <li>{strings.livelihoodPersonnelTextFourItemOne}</li>
                    <li>{strings.livelihoodPersonnelTextFourItemTwo}</li>
                    <li>{strings.livelihoodPersonnelTextFourItemThree}</li>
                    <li>{strings.livelihoodPersonnelTextFourItemFour}</li>
                    <li>{strings.livelihoodPersonnelTextFourItemFive}</li>
                    <li>{strings.livelihoodPersonnelTextFourItemSix}</li>
                </ul>
                <div>{strings.livelihoodPersonnelTextFive}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.livelihoodSpecificationValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueLivelihoodServices';
