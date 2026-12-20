import { useTranslation } from '@ifrc-go/ui/hooks';
import { Section } from '@ifrc-go/ui/next';

import i18n from './i18n.json';

type SurgeCatalogueSectionType =
    | 'overview'
    | 'capacity'
    | 'emergencyServices'
    | 'designedFor'
    | 'personnel'
    | 'standardComponents'
    | 'specifications'
    | 'variationOnConfiguration'
    | 'services'
    | 'rapidResponsePersonnel'
    | 'roleProfile'
    | 'additionalResources';

interface Props {
    /** Which of the shared sections this is; it gives the heading */
    type: SurgeCatalogueSectionType;
    children: React.ReactNode;
    /** Lays out the content as a grid of cards */
    withCardGrid?: boolean;
}

/** A section that many surge catalogue pages have, such as Capacity or Personnel */
function SurgeCatalogueSection(props: Props) {
    const {
        type,
        children,
        withCardGrid,
    } = props;

    const strings = useTranslation(i18n);

    const headings: Record<SurgeCatalogueSectionType, string> = {
        overview: strings.surgeCatalogueSectionOverview,
        capacity: strings.surgeCatalogueSectionCapacity,
        emergencyServices: strings.surgeCatalogueSectionEmergencyServices,
        designedFor: strings.surgeCatalogueSectionDesignedFor,
        personnel: strings.surgeCatalogueSectionPersonnel,
        standardComponents: strings.surgeCatalogueSectionStandardComponents,
        specifications: strings.surgeCatalogueSectionSpecifications,
        variationOnConfiguration: strings.surgeCatalogueSectionVariationOnConfiguration,
        services: strings.surgeCatalogueSectionServices,
        rapidResponsePersonnel: strings.surgeCatalogueSectionRapidResponsePersonnel,
        roleProfile: strings.surgeCatalogueSectionRoleProfile,
        additionalResources: strings.surgeCatalogueSectionAdditionalResources,
    };

    if (withCardGrid) {
        return (
            <Section
                heading={headings[type]}
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'md' }}
            >
                {children}
            </Section>
        );
    }

    return (
        <Section heading={headings[type]}>
            {children}
        </Section>
    );
}

export default SurgeCatalogueSection;
