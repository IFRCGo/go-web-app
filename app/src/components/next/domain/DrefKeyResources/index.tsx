import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    Section,
} from '@ifrc-go/ui/next';

import {
    ANTICIPATION_HUB_URL,
    DREF_AA_MANUAL_URL,
    DREF_ERF_URL,
    DREF_GUIDELINES_URL,
    DREF_PROCEDURES_URL,
    DREF_RBM_URL,
} from '#utils/domain/dref';

import DrefDocumentLink from '../DrefDocumentLink';

import i18n from './i18n.json';

interface Resource {
    key: string;
    name: string;
    description: string;
    url: string | undefined;
}

interface Props {
    /**
     * Both pillars open with the same two DREF documents, then anticipatory
     * adds the anticipatory action references and response adds the response
     * framework and planning guidance
     */
    pillar: 'anticipatory' | 'response';
}

/** Cards linking to the key DREF documents for a pillar */
function DrefKeyResources(props: Props) {
    const { pillar } = props;
    const strings = useTranslation(i18n);

    const sharedResources: Resource[] = [
        {
            key: 'procedures',
            name: strings.drefKeyResourcesProceduresName,
            description: strings.drefKeyResourcesProceduresDescription,
            url: DREF_PROCEDURES_URL,
        },
        {
            key: 'guidelines',
            name: strings.drefKeyResourcesGuidelinesName,
            description: strings.drefKeyResourcesGuidelinesDescription,
            url: DREF_GUIDELINES_URL,
        },
    ];

    const pillarResources: Resource[] = pillar === 'anticipatory'
        ? [
            {
                key: 'anticipationHub',
                name: strings.drefKeyResourcesAnticipationHubName,
                description: strings.drefKeyResourcesAnticipationHubDescription,
                url: ANTICIPATION_HUB_URL,
            },
            {
                key: 'aaManual',
                name: strings.drefKeyResourcesAaManualName,
                description: strings.drefKeyResourcesAaManualDescription,
                url: DREF_AA_MANUAL_URL,
            },
        ]
        : [
            {
                key: 'erf',
                name: strings.drefKeyResourcesErfName,
                description: strings.drefKeyResourcesErfDescription,
                url: DREF_ERF_URL,
            },
            {
                key: 'rbm',
                name: strings.drefKeyResourcesRbmName,
                description: strings.drefKeyResourcesRbmDescription,
                url: DREF_RBM_URL,
            },
        ];

    const resources = [...sharedResources, ...pillarResources];

    return (
        <Section
            heading={strings.drefKeyResourcesHeading}
            layout="grid"
            layoutOptions={{
                numPreferredColumns: 4,
                minColumnSize: 'md',
            }}
        >
            {resources.map((resource) => (
                <Card
                    key={resource.key}
                    heading={resource.name}
                    footerActions={(
                        <DrefDocumentLink
                            url={resource.url}
                            label={strings.drefKeyResourcesOpenDocument}
                        />
                    )}
                >
                    {resource.description}
                </Card>
            ))}
        </Section>
    );
}

export default DrefKeyResources;
