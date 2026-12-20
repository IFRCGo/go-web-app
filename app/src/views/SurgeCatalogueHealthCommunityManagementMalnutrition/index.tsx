import { useTranslation } from '@ifrc-go/ui/hooks';
import { Section } from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.healthCCMMTitle}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.healthCCMMCapacityDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.healthCCMMEmergencyServicesDetail}</div>
            </SurgeCatalogueSection>
            <Section
                heading={strings.healthCCMMDesignedFor}
            >
                <div>{strings.healthCCMMDesignedForDetail}</div>
            </Section>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.healthCCMMNsValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCommunityManagementMalnutrition';
