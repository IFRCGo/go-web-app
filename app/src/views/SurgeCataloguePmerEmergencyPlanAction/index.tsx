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
            heading={strings.EPOATitle}
            backLinkTo="surgeCataloguePmer"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetails}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <ul>
                    <li>{strings.emergencyDetailsOne}</li>
                    <li>{strings.emergencyDetailsTwo}</li>
                    <li>{strings.emergencyDetailsThree}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForDetails}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <div>{strings.personnelDetails}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationsCostDetails}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNSDetails}
                />
            </SurgeCatalogueSection>
            <Section
                heading={strings.additionalTitle}
            >
                <div>{strings.additionalDetails}</div>
            </Section>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCataloguePmerEmergencyPlanAction';
