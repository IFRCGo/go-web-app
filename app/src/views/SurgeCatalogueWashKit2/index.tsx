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
            heading={strings.washKitTitle}
            backLinkTo="surgeCatalogueWash"
        >
            <Image
                src="https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/wash-kit2_01.jpg"
                alt=""
                caption={strings.washKitWashKit2}
            />
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.washKitCapacityText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.washKitEmergencyServicesSectionOne}</div>
                <div>{strings.washKitEmergencyServicesSectionTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.washKit2SpecificationWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.washKit2SpecificationVolumeValue}
                />
                <div>
                    {strings.washKit2SpecificationDetail}
                </div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueWashKit2';
