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
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/health-ccmc_01.jpg',
                caption: strings.communityCaseImageCaption,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.communityCaseTitle}
            backLinkTo="surgeCatalogueHealth"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.communityCaseCapacityDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.communityCaseEmergencyServicesDetailOne}</div>
                <div>{strings.communityCaseEmergencyServicesDetailTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.communityCaseDesignedForDetailOne}</div>
                <div>{strings.communityCaseDesignedForDetailTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <DataDisplay
                    label={strings.communityCasePersonnelLabel}
                    value={strings.communityCasePersonnelValue}
                />
                <SurgeCatalogueDetail
                    type="composition"
                    value={strings.communityCasePersonnelCompositionValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <ul>
                    <li>
                        {strings.communityCaseStandardListItemOne}
                    </li>
                    <ul>
                        <li>
                            {strings.communityCaseStandardListItemTwo}
                        </li>
                    </ul>
                    <li>
                        {strings.communityCaseStandardListItemThree}
                    </li>
                    <li>
                        {strings.communityCaseStandardListItemFour}
                    </li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.communityCaseSpecificationsWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.communityCaseSpecificationsVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.communityCaseSpecificationNationalSocietiesValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                <div>{strings.communityCaseVariationOnConfigurationDetail}</div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthCommunityCaseManagementCholera';
