import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    RadioInput,
    TextArea,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type GoApiResponse } from '#utils/restRequest';

import type { PartialAssessment } from '../../../schema';

import i18n from './i18n.json';

type AreaResponse = NonNullable<PartialAssessment['area_responses']>[number]
type ComponentResponse = NonNullable<AreaResponse['component_responses']>[number];

type Value = NonNullable<ComponentResponse['question_responses']>[number];

type PerFormQuestionResponse = GoApiResponse<'/api/v2/per-formquestion/'>;
type PerFormQuestion = NonNullable<PerFormQuestionResponse['results']>[number];
type PerFormAnswer = PerFormQuestion['answers'][number];

function answerKeySelector(answer: PerFormAnswer) {
    return answer.id;
}

function answerLabelSelector(answer: PerFormAnswer) {
    return answer.text;
}

interface Props {
    question: PerFormQuestion;
    componentNumber: number;
    onChange: (value: SetValueArg<Value>, index: number | undefined) => void;
    index: number | undefined;
    value: Value | undefined | null;
    error: Error<Value> | undefined;
}

function QuestionInput(props: Props) {
    const {
        onChange,
        index,
        value,
        question,
        error: formError,
        componentNumber,
    } = props;

    const strings = useTranslation(i18n);
    const setFieldValue = useFormObject(
        index,
        onChange,
        () => ({
            question: question.id,
        }),
    );

    const error = useMemo(
        () => getErrorObject(formError),
        [formError],
    );

    const questionTitle = isDefined(question.question_num)
        ? `${componentNumber}.${question.question_num}. ${question.question}`
        : (question.question ?? '');

    return (
        <FieldGroup
            heading={questionTitle}
            description={question.description}
            error={getErrorString(formError)}
        >
            <RadioInput
                name="answer"
                ariaLabel={questionTitle}
                options={question.answers}
                keySelector={answerKeySelector}
                labelSelector={answerLabelSelector}
                value={value?.answer}
                error={getErrorString(error?.answer)}
                onChange={setFieldValue}
                withDeselect
            />
            <TextArea
                name="notes"
                ariaLabel={strings.placeholderNotesAndVerification}
                placeholder={strings.placeholderNotesAndVerification}
                value={value?.notes}
                error={getErrorString(error?.notes)}
                onChange={setFieldValue}
                rows={2}
            />
        </FieldGroup>
    );
}

export default QuestionInput;
