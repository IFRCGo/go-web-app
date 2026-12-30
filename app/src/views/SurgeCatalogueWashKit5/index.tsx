import { useTranslation } from '@ifrc-go/ui/hooks';
import { Image } from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.washKit5Title}
            backLinkTo="surgeCatalogueWash"
        >
            <Image
                src="https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-kit5_01.jpg"
                alt=""
                caption={strings.washKit5}
            />
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.washKit5CapacityText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.washKit5EmergencyServicesSectionOne}</div>
                <div>{strings.washKit5EmergencyServicesSectionTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.washKit5SpecificationWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.washKit5SpecificationVolumeValue}
                />
                <div>
                    {strings.washKit5SpecificationDetail}
                </div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueWashKit5';
