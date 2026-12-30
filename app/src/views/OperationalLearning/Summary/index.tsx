import { useState } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    Description,
    ExpandableSection,
    Tag,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';

import OpsLearningSources from '#components/next/domain/OpsLearningSources';

import i18n from './i18n.json';

interface Props {
    id: number;
    summaryType: 'sector' | 'component';
    summaryTitle: string;
    extractsCount: number;
    summaryContent: string | null | undefined;
}

function Summary(props: Props) {
    const {
        id,
        summaryType,
        summaryTitle,
        extractsCount,
        summaryContent,
    } = props;

    const strings = useTranslation(i18n);
    const [sourcesExpanded, setSourcesExpanded] = useState(false);

    return (
        <Card
            heading={summaryTitle}
            withCompactHeading
            withoutHeaderBorder
            actions={(
                <Tag
                    label={resolveToString(
                        extractsCount > 1
                            ? strings.summaryExtractsCount
                            : strings.summaryExtractCount,
                        { count: extractsCount },
                    )}
                />
            )}
        >
            <Description>{summaryContent}</Description>
            <ExpandableSection
                variant="text"
                heading={sourcesExpanded ? strings.closeSources : strings.seeSources}
                onExpansionChange={setSourcesExpanded}
            >
                {/* NOTE: the sources are fetched only once they are shown */}
                {sourcesExpanded && (
                    <OpsLearningSources
                        summaryId={id}
                        summaryType={summaryType}
                    />
                )}
            </ExpandableSection>
        </Card>
    );
}

export default Summary;
