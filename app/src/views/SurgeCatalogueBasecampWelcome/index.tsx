import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';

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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/OSH_Admin_and_Welcome/e3bce75432d44638b280e2287d92fe3f/admin_welcome.jpg',
                caption: strings.basecampEruWelcomeImageOne,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.basecampEruWelcomeTitle}
            backLinkTo="surgeCatalogueBasecamp"
            imageList={imageList}
        >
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
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.designedForDetailsSectionOne}</li>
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
                    <li>{strings.basecampEruComponentListItemTwelve}</li>
                    <li>{strings.basecampEruComponentListItemLast}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.specificationsVolumeValue}
                />
                <DataDisplay
                    value={strings.specificationsCostValue}
                    label={strings.specificationsCostLabel}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNationalSocietyValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                {strings.variationDetails}
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueBasecampWelcome';
