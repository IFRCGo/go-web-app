import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BarChart,
    DataDisplay,
    DataDisplayList,
    ExpandableSection,
    ListView,
    ProgressBar,
    StackedProgressBar,
} from '@ifrc-go/ui/next';
import {
    resolveToString,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    compareNumber,
    isDefined,
    isNotDefined,
    listToGroupList,
    listToMap,
    mapToList,
} from '@togglecorp/fujs';
import { type PartialForm } from '@togglecorp/toggle-form';

import {
    getPerAreaColor,
    getPerRatingColor,
} from '#utils/domain/per';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type PerOptionsResponse = GoApiResponse<'/api/v2/per-options/'>;
type AssessmentRequestBody = GoApiResponse<'/api/v2/per-assessment/{id}/', 'PATCH'>;

type PartialAssessment = PartialForm<
    AssessmentRequestBody,
    'area' | 'component' | 'question'
>;

interface Props {
    perOptionsResponse: PerOptionsResponse | undefined;
    areaResponses: PartialAssessment['area_responses'] | undefined;
    totalQuestionCount: number | undefined;
    /** The areas to show the average rating of */
    areaIdToTitleMap: Record<number, string | undefined>;
}

interface RatingGroup {
    ratingValue: number | undefined;
    ratingDisplay: string | undefined;
    components: unknown[];
}

function numberOfComponentsSelector({ components }: RatingGroup) {
    return components.length;
}

function perRatingColorSelector({ ratingValue }: RatingGroup) {
    return getPerRatingColor(ratingValue);
}

function perRatingLabelSelector({ ratingValue, ratingDisplay }: RatingGroup) {
    return `${ratingValue}-${ratingDisplay}`;
}

interface AreaRating {
    areaId: string;
    rating: number;
    areaDisplay: string;
}

function areaKeySelector({ areaId }: AreaRating) {
    return areaId;
}

function areaRatingSelector({ rating }: AreaRating) {
    return rating;
}

function areaLabelSelector({ areaDisplay }: AreaRating) {
    return areaDisplay;
}

function areaColorSelector({ areaId }: AreaRating) {
    return getPerAreaColor(Number(areaId));
}

/**
 * A collapsible summary of a PER assessment: the benchmarks assessed with
 * their answers, the components per rating and the average rating per area
 */
function PerAssessmentSummary(props: Props) {
    const {
        perOptionsResponse,
        areaResponses,
        totalQuestionCount,
        areaIdToTitleMap,
    } = props;

    const strings = useTranslation(i18n);

    const ratingIdToTitleMap = listToMap(
        perOptionsResponse?.componentratings,
        (rating) => rating.id,
        (rating) => rating.title,
    );

    const ratingIdToValueMap = listToMap(
        perOptionsResponse?.componentratings,
        (rating) => rating.id,
        (rating) => rating.value,
    );

    const answerIdToLabelMap = listToMap(
        perOptionsResponse?.answers,
        (answer) => answer.id,
        (answer) => answer.text,
    );

    const allAnsweredResponses = areaResponses?.map(
        (areaResponse) => areaResponse?.component_responses?.map(
            (componentResponse) => componentResponse.question_responses,
        ),
    ).flat(2).filter(
        (questionResponse) => isDefined(questionResponse?.answer),
    );

    const groupedResponses = listToGroupList(
        allAnsweredResponses ?? [],
        (response) => response?.answer ?? -1,
    );

    const groupedResponseList = mapToList(
        groupedResponses,
        (responses, answer) => {
            if (isNotDefined(answer)) {
                return undefined;
            }

            const numericAnswer = Number(answer);

            if (numericAnswer === -1) {
                return undefined;
            }

            return {
                answer: numericAnswer,
                responses,
                answerDisplay: answerIdToLabelMap?.[Number(answer)],
            };
        },
    ).filter(isDefined);

    const allAnsweredComponents = areaResponses?.map(
        (areaResponse) => areaResponse?.component_responses,
    ).flat().filter((component) => isDefined(component?.rating));

    const ratingGroupedComponents = listToGroupList(
        allAnsweredComponents,
        (component) => component?.rating ?? 0,
    );

    const statusGroupedComponentList: RatingGroup[] = mapToList(
        ratingGroupedComponents,
        (components, rating) => ({
            ratingValue: ratingIdToValueMap?.[Number(rating)],
            ratingDisplay: ratingIdToTitleMap?.[Number(rating)],
            components,
        }),
    )?.sort(
        (a, b) => compareNumber(a.ratingValue, b.ratingValue, -1),
    ) ?? [];

    const averageRatingByAreaMap = listToMap(
        areaResponses ?? [],
        (areaResponse) => areaResponse?.area ?? -1,
        (areaResponse) => {
            // NOTE: do we take the average of only rated components or of all the
            // components?
            // Also, 'component.rating' refers to the component ID and is misnamed.
            const filteredComponents = areaResponse?.component_responses?.filter(
                (component) => isDefined(component?.rating)
                    && component.rating !== 1,
            ) ?? [];

            if (filteredComponents.length === 0) {
                return 0;
            }

            const ratings = filteredComponents.map(
                (component) => (
                    isDefined(component.rating)
                        ? ratingIdToValueMap?.[component.rating]
                        : 0
                ),
            );

            const ratingSum = sumSafe(ratings) ?? 0;
            return ratingSum / filteredComponents.length;
        },
    );

    // FIXME: It does not make sense to receive a map to only use it's key
    const averageRatingByAreaList: AreaRating[] = mapToList(
        areaIdToTitleMap,
        (_, areaId) => ({
            areaId,
            rating: averageRatingByAreaMap[Number(areaId)] ?? 0,
            areaDisplay: resolveToString(
                strings.perAssessmentSummaryArea,
                { areaId },
            ),
        }),
    );

    // NOTE: the bars are drawn against the number of areas, as they always were
    const maxAreaRating = averageRatingByAreaList.length;

    const description = isDefined(allAnsweredResponses) && isDefined(totalQuestionCount)
        ? resolveToString(
            strings.perAssessmentSummaryDescription,
            {
                numAnsweredResponses: allAnsweredResponses.length,
                totalQuestionCount,
            },
        )
        : undefined;

    return (
        <ExpandableSection
            heading={strings.perAssessmentSummaryHeading}
            description={description}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'lg' }}
                spacing="lg"
            >
                <ProgressBar
                    heading={isDefined(totalQuestionCount) && resolveToString(
                        strings.perAssessmentSummaryBenchmarksAssessedTitle,
                        {
                            allAnsweredResponses: (
                                allAnsweredResponses?.length ?? '--'
                            ),
                            totalQuestionCount,
                        },
                    )}
                    value={allAnsweredResponses?.length ?? 0}
                    totalValue={totalQuestionCount}
                    description={groupedResponseList.length > 0 && (
                        <DataDisplayList
                            layout="inline"
                            variant="strong-value"
                        >
                            {groupedResponseList.map(
                                (groupedResponse) => (
                                    <DataDisplay
                                        key={groupedResponse.answer}
                                        label={groupedResponse.answerDisplay}
                                        value={groupedResponse.responses.length}
                                        valueType="number"
                                    />
                                ),
                            )}
                        </DataDisplayList>
                    )}
                />
                <StackedProgressBar
                    data={statusGroupedComponentList}
                    valueSelector={numberOfComponentsSelector}
                    colorSelector={perRatingColorSelector}
                    labelSelector={perRatingLabelSelector}
                />
                <BarChart
                    ariaLabel={strings.perAssessmentSummaryAverageRatingLabel}
                    data={averageRatingByAreaList}
                    keySelector={areaKeySelector}
                    valueSelector={areaRatingSelector}
                    labelSelector={areaLabelSelector}
                    colorSelector={areaColorSelector}
                    maxValue={maxAreaRating}
                    maxRows={averageRatingByAreaList.length}
                    withoutSorting
                />
            </ListView>
        </ExpandableSection>
    );
}

export default PerAssessmentSummary;
