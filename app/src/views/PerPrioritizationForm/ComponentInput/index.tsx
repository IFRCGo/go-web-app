import {
    useCallback,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BlockLoading,
    Card,
    Checkbox,
    DataDisplay,
    DataDisplayList,
    Description,
    ExpandableSection,
    ListView,
    Tag,
    TextArea,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
    listToGroupList,
    listToMap,
    mapToList,
} from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import type { GoApiResponse } from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import type { PartialPrioritization } from '../schema';
import QuestionOutput from './QuestionOutput';

import i18n from './i18n.json';

type AssessmentResponse = GoApiResponse<'/api/v2/per-assessment/{id}/'>;
type AreaResponse = NonNullable<AssessmentResponse['area_responses']>[number];
type ComponentResponse = NonNullable<AreaResponse['component_responses']>[number];

type PerFormComponentResponse = GoApiResponse<'/api/v2/per-formcomponent/'>;
type Value = NonNullable<PartialPrioritization['prioritized_action_responses']>[number];

interface Props {
    value: Value | undefined;
    onChange: (value: SetValueArg<Value>, index: number | undefined) => void;
    index: number | undefined;
    error: Error<Value> | undefined;
    component: NonNullable<PerFormComponentResponse['results']>[number];
    onSelectionChange: (checked: boolean, index: number | undefined, componentId: number) => void;
    questionResponses: ComponentResponse['question_responses'];
    ratingDisplay?: string | undefined | null;
    readOnly?: boolean;
    disabled?: boolean;
}

function ComponentInput(props: Props) {
    const {
        index,
        value,
        onChange,
        component,
        onSelectionChange,
        questionResponses,
        ratingDisplay,
        readOnly,
        error: errorFromProps,
        disabled,
    } = props;

    const strings = useTranslation(i18n);
    const [expanded, setExpanded] = useState(false);

    const {
        pending: formQuestionsPending,
        response: formQuestions,
    } = useRequest({
        skip: !expanded,
        url: '/api/v2/per-formquestion/',
        query: {
            limit: 9999,
            component: component.id,
        },
    });

    const mappedQuestions = listToMap(
        formQuestions?.results ?? [],
        (formQuestion) => formQuestion.id,
        (formQuestion) => ({
            ...formQuestion,
            answerMap: listToMap(
                formQuestion.answers,
                (answer) => answer.id,
                (answer) => answer.text,
            ),
        }),
    );

    const mappedQuestionResponses = listToMap(
        questionResponses?.map(
            (questionResponse) => {
                const {
                    question,
                    answer,
                } = questionResponse;
                if (isNotDefined(question) || isNotDefined(answer)) {
                    return null;
                }

                return {
                    ...questionResponse,
                    question,
                    answer,
                };
            },
        ).filter(isDefined) ?? [],
        (questionResponse) => questionResponse.question,
        (questionResponse) => ({
            answer: questionResponse.answer,
            notes: questionResponse.notes,
            answerDisplay: mappedQuestions[questionResponse.question]
                ?.answerMap[questionResponse.answer],
        }),
    );

    const numResponses = mappedQuestionResponses ? Object.keys(mappedQuestionResponses).length : 0;
    const answerStats = formQuestions ? mapToList(
        listToGroupList(
            Object.values(mappedQuestionResponses ?? {}),
            // FIXME: check why answerDisplay can be undefined
            (response) => response.answerDisplay ?? '??',
        ),
        (item, key) => ({ answer: key, num: item.length }),
    ) : [];

    const setFieldValue = useFormObject(
        index,
        onChange,
        () => ({
            component: component.id,
        }),
    );

    const handleCheck = useCallback((checked: boolean, checkIndex: number | undefined) => {
        if (!readOnly) {
            onSelectionChange(checked, checkIndex, component.id);
        }
    }, [component.id, readOnly, onSelectionChange]);

    const componentNum = component.component_num;

    const error = getErrorObject(errorFromProps);

    if (isNotDefined(componentNum)) {
        return null;
    }

    const rowErrorMessage = getErrorString(errorFromProps);

    return (
        <Card
            heading={isTruthyString(component.component_letter)
                ? `${component.component_num}(${component.component_letter}). ${component.title}`
                : `${component.component_num}. ${component.title}`}
            withCompactHeading
            actions={(
                <Tag label={ratingDisplay ?? strings.notReviewed} />
            )}
        >
            {isDefined(rowErrorMessage) && (
                <Description status="negative">{rowErrorMessage}</Description>
            )}
            <Checkbox
                name={index}
                label={strings.selectComponentLabel}
                value={isDefined(value)}
                onChange={handleCheck}
                readOnly={readOnly}
            />
            <TextArea
                name="justification_text"
                ariaLabel={strings.perJustification}
                value={value?.justification_text}
                onChange={setFieldValue}
                placeholder={strings.perJustification}
                disabled={isNotDefined(value) || disabled}
                rows={2}
                error={getErrorString(error?.justification_text)}
                readOnly={readOnly}
            />
            <ExpandableSection
                heading={resolveToString(
                    strings.benchmarksAssessed,
                    { count: numResponses },
                )}
                onExpansionChange={setExpanded}
            >
                {formQuestionsPending && (
                    <BlockLoading compact />
                )}
                {answerStats.length > 0 && (
                    <DataDisplayList
                        layout="inline"
                        variant="plain"
                    >
                        {answerStats.map((answerStat) => (
                            <DataDisplay
                                key={answerStat.answer}
                                label={answerStat.answer}
                                value={answerStat.num}
                                valueType="number"
                                formatOptions={{ prefix: 'x' }}
                            />
                        ))}
                    </DataDisplayList>
                )}
                <ListView
                    layout="block"
                    spacing="sm"
                >
                    {formQuestions?.results?.map(
                        (perFormQuestion) => (
                            <QuestionOutput
                                key={perFormQuestion.id}
                                question={perFormQuestion.question}
                                questionNum={perFormQuestion.question_num}
                                componentNum={componentNum}
                                answer={mappedQuestionResponses?.[perFormQuestion.id]
                                    ?.answerDisplay}
                                notes={mappedQuestionResponses?.[perFormQuestion.id]?.notes}
                            />
                        ),
                    )}
                </ListView>
            </ExpandableSection>
        </Card>
    );
}

export default ComponentInput;
