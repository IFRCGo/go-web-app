import {
    Description,
    InlineView,
    ListView,
    Text,
} from '@ifrc-go/ui/next';
import {
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

interface Props {
    question: string | undefined | null;
    answer: string | undefined | null;
    // FIXME: Check why question number and even question can be undefined
    questionNum: number | undefined | null;
    componentNum: number;
    notes?: string | null;
}

function QuestionOutput(props: Props) {
    const {
        questionNum,
        componentNum,
        question,
        answer,
        notes,
    } = props;

    if (isNotDefined(questionNum)) {
        return null;
    }

    return (
        <ListView
            layout="block"
            spacing="xs"
        >
            <InlineView
                before={`${componentNum}.${questionNum}.`}
                after={(
                    <Text variant="strong">
                        {answer}
                    </Text>
                )}
                alignItems="start"
            >
                {question}
            </InlineView>
            {isTruthyString(notes) && (
                <Description variant="light">
                    {notes}
                </Description>
            )}
        </ListView>
    );
}

export default QuestionOutput;
