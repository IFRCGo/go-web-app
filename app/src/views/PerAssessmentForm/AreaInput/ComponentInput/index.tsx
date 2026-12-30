import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    ExpandableSection,
    FieldGroup,
    FormSection,
    Heading,
    HtmlDisplay,
    ListView,
    SelectInput,
    TextArea,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';
import {
    compareNumber,
    isDefined,
    isFalsyString,
    isNotDefined,
    listToGroupList,
    listToMap,
    mapToList,
} from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormArray,
    useFormObject,
} from '@togglecorp/toggle-form';

import {
    type GoApiResponse,
    type ListResponseItem,
} from '#utils/restRequest';

import { type PartialAssessment } from '../../schema';
import QuestionInput from './QuestionInput';

import i18n from './i18n.json';

type PerOptionsResponse = GoApiResponse<'/api/v2/per-options/'>;
type RatingOption = NonNullable<PerOptionsResponse['componentratings']>[number];

type AreaResponse = NonNullable<PartialAssessment['area_responses']>[number]
type Value = NonNullable<AreaResponse['component_responses']>[number];

type PerFormComponentResponse = GoApiResponse<'/api/v2/per-formcomponent/'>;
type PerFormComponent = ListResponseItem<PerFormComponentResponse>;
type PerFormQuestionResponse = GoApiResponse<'/api/v2/per-formquestion/'>;
type PerFormQuestion = ListResponseItem<PerFormQuestionResponse>;
type QuestionGroupResponse = GoApiResponse<'/api/v2/per-formquestion-group/'>;
type QuestionGroup = ListResponseItem<QuestionGroupResponse>;

const NO_GROUP = -1;

function getComponentTitle(component: PerFormComponent) {
    if (isFalsyString(component.component_letter)) {
        return `${component.component_num}. ${component.title}`;
    }

    return `${component.component_num}(${component.component_letter}). ${component.title}`;
}

function ratingLabelSelector(option: RatingOption) {
    return `${option.value} - ${option.title}`;
}

interface Props {
    component: PerFormComponent;
    questions: PerFormQuestion[] | undefined;
    onChange: (value: SetValueArg<Value>, index: number | undefined) => void;
    index: number | undefined;
    value: Value | undefined | null;
    error: Error<Value> | undefined;
    disabled?: boolean;
    ratingOptions: PerOptionsResponse['componentratings'] | undefined;
    questionGroups: QuestionGroup[] | undefined;
    epi_considerations: boolean | null | undefined;
    urban_considerations: boolean | null | undefined;
    climate_environmental_considerations: boolean | null | undefined;
    migration_considerations: boolean | null | undefined;
    readOnly?: boolean;
}

function ComponentInput(props: Props) {
    const {
        onChange,
        index,
        value,
        error: formError,
        component,
        questions,
        ratingOptions,
        epi_considerations,
        disabled = false,
        urban_considerations,
        climate_environmental_considerations,
        migration_considerations,
        questionGroups,
        readOnly,
    } = props;

    const strings = useTranslation(i18n);

    const setFieldValue = useFormObject(
        index,
        onChange,
        () => ({
            component: component.id,
        }),
    );

    const error = useMemo(
        () => getErrorObject(formError),
        [formError],
    );

    const questionInputError = useMemo(
        () => getErrorObject(error?.question_responses),
        [error],
    );

    // FIXME: We might need to use useFormArrayWithEmptyCheck
    const {
        setValue: setQuestionValue,
    } = useFormArray<'question_responses', NonNullable<Value['question_responses']>[number]>(
        'question_responses',
        setFieldValue,
    );

    const questionResponseMapping = listToMap(
        value?.question_responses ?? [],
        (questionResponse) => questionResponse.question,
        (questionResponse, _, componentResponseIndex) => ({
            index: componentResponseIndex,
            value: questionResponse,
        }),
    );

    const componentNumber = component.component_num;

    const questionGroupById = useMemo(
        () => listToMap(
            questionGroups,
            ({ id }) => id,
        ),
        [questionGroups],
    );

    const groupedQuestions = useMemo(
        () => listToGroupList(
            // FIXME: this sort will mutate the data
            questions?.sort((q1, q2) => compareNumber(q1.question_num, q2.question_num)),
            (question) => question.question_group ?? NO_GROUP,
        ),
        [questions],
    );

    const groupedQuestionList = useMemo(
        () => mapToList(
            groupedQuestions,
            (questionsInGroup, groupId) => ({
                groupId: Number(groupId),
                questionsInGroup,
            }),
        )?.sort((g1, g2) => compareNumber(
            g1.questionsInGroup[0]?.question_num,
            g2.questionsInGroup[0]?.question_num,
        )),
        [groupedQuestions],
    );

    if (isNotDefined(componentNumber)) {
        return null;
    }

    if (component.is_parent) {
        return (
            <ListView
                layout="block"
                spacing="xs"
            >
                <Heading>
                    {getComponentTitle(component)}
                </Heading>
                <Description>
                    {component.description}
                </Description>
            </ListView>
        );
    }

    const componentErrorMessage = getErrorString(formError);
    const questionErrorMessage = getErrorString(error?.question_responses);

    const considerations = [
        {
            key: 'epi_considerations',
            enabled: epi_considerations,
            heading: strings.epiConsiderationTitle,
            guidance: component.epi_considerations_guidance,
        },
        {
            key: 'urban_considerations',
            enabled: urban_considerations,
            heading: strings.urbanConsiderationTitle,
            guidance: component.urban_considerations_guidance,
        },
        {
            key: 'climate_environmental_considerations',
            enabled: climate_environmental_considerations,
            heading: strings.environmentConsiderationTitle,
            guidance: component.climate_environmental_considerations_guidance,
        },
        {
            key: 'migration_considerations',
            enabled: migration_considerations,
            heading: strings.migrationConsiderationTitle,
            guidance: component.migration_considerations_guidance,
        },
    ] as const;

    return (
        <ExpandableSection
            heading={getComponentTitle(component)}
            description={component.description}
            actions={(
                <SelectInput
                    name="rating"
                    ariaLabel={strings.ratingLabel}
                    value={value?.rating}
                    error={getErrorString(error?.rating)}
                    onChange={setFieldValue}
                    placeholder={readOnly
                        ? strings.placeholderReviewedRating
                        : strings.placeholderSelectRating}
                    options={ratingOptions}
                    keySelector={numericIdSelector}
                    labelSelector={ratingLabelSelector}
                    disabled={disabled}
                    readOnly={readOnly}
                />
            )}
            initiallyExpanded
        >
            <FormSection
                disabled={disabled}
                readOnly={readOnly}
            >
                {isDefined(componentErrorMessage) && (
                    <Description status="negative">{componentErrorMessage}</Description>
                )}
                {isDefined(questionErrorMessage) && (
                    <Description status="negative">{questionErrorMessage}</Description>
                )}
                {groupedQuestionList?.map(
                    ({ groupId, questionsInGroup }) => {
                        const questionItemList = questionsInGroup.map(
                            (question) => (
                                <QuestionInput
                                    componentNumber={componentNumber}
                                    key={question.id}
                                    question={question}
                                    index={questionResponseMapping[question.id]?.index}
                                    value={questionResponseMapping[question.id]?.value}
                                    error={questionInputError?.[question.id]}
                                    onChange={setQuestionValue}
                                />
                            ),
                        );

                        const groupDetails = questionGroupById?.[groupId];

                        if (groupId === NO_GROUP || isNotDefined(groupDetails)) {
                            return (
                                <ListView
                                    key={groupId}
                                    layout="block"
                                    spacing="sm"
                                >
                                    {questionItemList}
                                </ListView>
                            );
                        }

                        return (
                            <FormSection
                                key={groupId}
                                heading={groupDetails.title}
                            >
                                {questionItemList}
                            </FormSection>
                        );
                    },
                )}
                <FieldGroup heading={strings.notes}>
                    <TextArea
                        name="notes"
                        ariaLabel={strings.notes}
                        value={value?.notes}
                        error={getErrorString(error?.notes)}
                        onChange={setFieldValue}
                    />
                </FieldGroup>
                {considerations.filter(({ enabled }) => enabled).map(
                    (consideration) => (
                        <FieldGroup
                            key={consideration.key}
                            heading={consideration.heading}
                            description={(
                                <HtmlDisplay value={consideration.guidance} />
                            )}
                        >
                            <TextArea
                                name={consideration.key}
                                ariaLabel={consideration.heading}
                                value={value?.[consideration.key]}
                                error={getErrorString(error?.[consideration.key])}
                                onChange={setFieldValue}
                                rows={8}
                            />
                        </FieldGroup>
                    ),
                )}
            </FormSection>
        </ExpandableSection>
    );
}

export default ComponentInput;
