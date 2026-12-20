import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    InlineView,
    KeyFigureCard,
    MoreInfo,
    Text,
} from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type KeyFigureItem = GoApiResponse<'/api/v2/emergency/{id}/'>['key_figures'][number];

interface Props {
    keyFigure: KeyFigureItem;
}

// NOTE: the server sends free text (e.g. "1.2M", "2,000-3,000"); only whole numbers are formatted
function getWholeNumber(value: string) {
    const valueWithoutSeparators = value.replace(/[,\s]/g, '');
    return /^\d+$/.test(valueWithoutSeparators) ? Number(valueWithoutSeparators) : undefined;
}

function CustomKeyFigure(props: Props) {
    const { keyFigure } = props;

    const strings = useTranslation(i18n);

    const wholeNumber = getWholeNumber(keyFigure.number);

    const sourceInfo = (
        <DataDisplay
            label={strings.customKeyFigureSourceLabel}
            value={keyFigure.source}
            valueType="text"
            variant="plain"
            textSize="sm"
        />
    );

    if (isNotDefined(wholeNumber)) {
        // NOTE: KeyFigureCard only takes numbers, so free text gets the same
        // layout from text in a Card
        return (
            <Card>
                <InlineView
                    after={(
                        <MoreInfo heading={keyFigure.deck}>
                            {sourceInfo}
                        </MoreInfo>
                    )}
                    alignItems="start"
                >
                    <Text
                        variant="strong"
                        textSize="xl"
                    >
                        {keyFigure.number}
                    </Text>
                </InlineView>
                <Text textSize="sm">
                    {keyFigure.deck}
                </Text>
            </Card>
        );
    }

    return (
        <KeyFigureCard
            label={keyFigure.deck}
            value={wholeNumber}
            textSize="xl"
            info={sourceInfo}
        />
    );
}

export default CustomKeyFigure;
