import { useState } from 'react';
import { InformationLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    Description,
    ExpandableSection,
    ListView,
    NumberDisplay,
    Section,
} from '@ifrc-go/ui/next';
import {
    formatDate,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import FlagLineIcon from '#components/FlagLineIcon';
import OpsLearningSources from '#components/next/domain/OpsLearningSources';
import Link from '#components/next/Link';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type OpsLearningSummaryResponse = GoApiResponse<'/api/v2/ops-learning/summary/'>;

interface Props {
    opsLearningSummaryResponse: OpsLearningSummaryResponse | undefined;
    /** Just above the note on how the insights were made, such as where to find more */
    beforeDisclaimer?: React.ReactNode;
}

/** The three AI-generated key insights of an operational learning summary, with their sources */
function OpsLearningKeyInsights(props: Props) {
    const {
        opsLearningSummaryResponse,
        beforeDisclaimer,
    } = props;

    const strings = useTranslation(i18n);
    const [sourcesExpanded, setSourcesExpanded] = useState(false);

    const insights = [
        {
            key: 'insight1',
            heading: opsLearningSummaryResponse?.insights1_title,
            content: opsLearningSummaryResponse?.insights1_content,
        },
        {
            key: 'insight2',
            heading: opsLearningSummaryResponse?.insights2_title,
            content: opsLearningSummaryResponse?.insights2_content,
        },
        {
            key: 'insight3',
            heading: opsLearningSummaryResponse?.insights3_title,
            content: opsLearningSummaryResponse?.insights3_content,
        },
    ].filter((insight) => isDefined(insight.heading));

    return (
        <ListView layout="block">
            <ListView
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 3,
                    minColumnSize: 'md',
                }}
            >
                {insights.map((insight) => (
                    <Card
                        key={insight.key}
                        heading={insight.heading}
                        withCompactHeading
                        withoutHeaderBorder
                    >
                        <Description textSize="sm">{insight.content}</Description>
                    </Card>
                ))}
            </ListView>
            {beforeDisclaimer}
            <Section surface="contrast">
                <Description
                    variant="light"
                    textSize="sm"
                    icon={<InformationLineIcon />}
                >
                    {resolveToComponent(strings.opsLearningKeyInsightsDisclaimer, {
                        numOfExtractsUsed: (
                            <NumberDisplay
                                value={opsLearningSummaryResponse?.used_extracts_count}
                            />
                        ),
                        totalNumberOfExtracts: (
                            <NumberDisplay
                                value={opsLearningSummaryResponse?.total_extracts_count}
                            />
                        ),
                        appealsFromDate: formatDate(
                            opsLearningSummaryResponse?.earliest_appeal_date,
                            'MMM-yyyy',
                        ),
                        appealsToDate: formatDate(
                            opsLearningSummaryResponse?.latest_appeal_date,
                            'MMM-yyyy',
                        ),
                        methodologyLink: (
                            <Link
                                href="https://go-wiki.ifrc.org/en/user_guide/ops_learning"
                                external
                                variant="underline"
                            >
                                {strings.opsLearningKeyInsightsMethodologyLinkLabel}
                            </Link>
                        ),
                    })}
                </Description>
            </Section>
            {isDefined(opsLearningSummaryResponse) && (
                <ExpandableSection
                    variant="text"
                    heading={sourcesExpanded
                        ? strings.opsLearningKeyInsightsCloseSources
                        : strings.opsLearningKeyInsightsSeeSources}
                    onExpansionChange={setSourcesExpanded}
                    actions={(
                        <Link
                            href="https://forms.office.com/pages/responsepage.aspx?id=5Tu1ok5zbE6rDdGE9g_ZF4KwLxGrbflAt2rbQ7DtFG5UQU1CTEZTSldLQ0ZTVEtPSVdQQklOVzBDVi4u"
                            before={<FlagLineIcon />}
                            status="negative"
                            external
                        >
                            {strings.opsLearningKeyInsightsReportIssue}
                        </Link>
                    )}
                >
                    {/* NOTE: the sources are fetched only once they are shown */}
                    {sourcesExpanded && (
                        <OpsLearningSources
                            summaryId={opsLearningSummaryResponse.id}
                            summaryType="insight"
                        />
                    )}
                </ExpandableSection>
            )}
        </ListView>
    );
}

export default OpsLearningKeyInsights;
