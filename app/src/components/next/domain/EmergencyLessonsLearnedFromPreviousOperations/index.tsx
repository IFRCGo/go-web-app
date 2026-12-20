import { useState } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Section,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import OpsLearningKeyInsights from '#components/next/domain/OpsLearningKeyInsights';
import Link from '#components/next/Link';
import { PER_LEARNING_LESSONS_LEARNED } from '#utils/constants';
import {
    getOpsLearningRouteState,
    SUMMARY_NO_EXTRACT_AVAILABLE,
    SUMMARY_STATUS_FAILED,
    SUMMARY_STATUS_PENDING,
    SUMMARY_STATUS_SUCCESS,
} from '#utils/domain/opsLearning';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type OpsLearningSummaryResponse = GoApiResponse<'/api/v2/ops-learning/summary/'>;

interface Props {
    country: number;
    // NOTE: only seeds the Operational Learning links, the lessons here are not filtered by it
    disasterType: number | null | undefined;
}

/** The key insights from the lessons learned in a country's previous operations */
function EmergencyLessonsLearnedFromPreviousOperations(props: Props) {
    const {
        country,
        disasterType,
    } = props;

    const strings = useTranslation(i18n);

    const [tmpResponse, setTmpResponse] = useState<OpsLearningSummaryResponse | undefined>(
        undefined,
    );

    const {
        response: summaryResponse = tmpResponse,
        pending: summaryPending,
    } = useRequest({
        url: '/api/v2/ops-learning/summary/',
        query: {
            appeal_code__country: country,
            type_validated: PER_LEARNING_LESSONS_LEARNED,
        },
        shouldPoll: (poll) => {
            const { errored, value } = poll;

            const stopPolling = errored
                || value?.status === SUMMARY_STATUS_FAILED
                || value?.status === SUMMARY_STATUS_SUCCESS
                || value?.status === SUMMARY_NO_EXTRACT_AVAILABLE;

            if (stopPolling) {
                setTmpResponse(value as OpsLearningSummaryResponse);
                return -1;
            }

            return 5000;
        },
        preserveResponse: true,
    });

    const emptyMessage = resolveToComponent(
        strings.emergencyLessonsLearnedEmptyMessage,
        {
            link: (
                <Link
                    to="operationalLearning"
                    // NOTE: this country has no learnings, so only the hazard type is kept
                    state={getOpsLearningRouteState({ disasterType })}
                    variant="underline"
                >
                    {strings.emergencyLessonsLearnedLinkLabel}
                </Link>
            ),
        },
    );

    return (
        <Section
            heading={strings.emergencyLessonsLearnedHeading}
            pending={summaryPending || summaryResponse?.status === SUMMARY_STATUS_PENDING}
            errored={summaryResponse?.status === SUMMARY_STATUS_FAILED}
            // FIXME(frozenhelium): it should be enough to only check insight 1
            empty={isNotDefined(summaryResponse?.insights1_title)
                && isNotDefined(summaryResponse?.insights2_title)
                && isNotDefined(summaryResponse?.insights3_title)}
            messages={{ empty: emptyMessage }}
        >
            <OpsLearningKeyInsights
                opsLearningSummaryResponse={summaryResponse}
                beforeDisclaimer={(
                    <Text>
                        {resolveToComponent(
                            strings.emergencyLessonsLearnedViewMoreMessage,
                            {
                                link: (
                                    <Link
                                        to="operationalLearning"
                                        state={getOpsLearningRouteState({ country, disasterType })}
                                        variant="underline"
                                        withLinkIcon
                                    >
                                        {strings.emergencyLessonsLearnedLinkLabel}
                                    </Link>
                                ),
                            },
                        )}
                    </Text>
                )}
            />
        </Section>
    );
}

export default EmergencyLessonsLearnedFromPreviousOperations;
