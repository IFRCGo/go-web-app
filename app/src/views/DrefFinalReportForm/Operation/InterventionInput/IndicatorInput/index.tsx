import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    ListView,
    NumberInput,
    TextInput,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialFinalReport } from '../../../schema';

import i18n from './i18n.json';

type PlannedInterventionFormFields = NonNullable<PartialFinalReport['planned_interventions']>[number];
type IndicatorFormFields = NonNullable<PlannedInterventionFormFields['indicators']>[number];

interface Props {
    value: IndicatorFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<IndicatorFormFields> | undefined;
    onChange: (clientId: string, value: IndicatorFormFields) => void;
}

/** An indicator planned in the DREF: only its actual value is reported */
function IndicatorInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);
    const rowError = getErrorString(errorFromProps);

    const handleFieldChange = useCallback(
        <K extends keyof IndicatorFormFields>(
            fieldValue: IndicatorFormFields[K],
            fieldName: K,
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    return (
        <ListView
            layout="block"
            spacing="sm"
        >
            {isDefined(rowError) && (
                <Description status="negative">{rowError}</Description>
            )}
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <TextInput
                    name="title"
                    label={strings.drefFormIndicatorTitleLabel}
                    value={value.title}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.title)}
                    required
                    readOnly
                />
                <NumberInput
                    name="target"
                    label={strings.drefFormIndicatorTargetLabel}
                    value={value.target}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.target)}
                    readOnly
                />
                <NumberInput
                    name="actual"
                    label={strings.drefOperationalUpdateIndicatorActualLabel}
                    value={value.actual}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.actual)}
                    required
                />
            </ListView>
        </ListView>
    );
}

export default IndicatorInput;
