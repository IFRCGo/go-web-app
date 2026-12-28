import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    RemovableItem,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialOpsUpdate } from '../../schema';

import i18n from './i18n.json';

type RiskSecurityFormFields = NonNullable<PartialOpsUpdate['risk_security']>[number];

interface Props {
    value: RiskSecurityFormFields;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<RiskSecurityFormFields> | undefined;
    onChange: (clientId: string, value: RiskSecurityFormFields) => void;
    onRemove: (clientId: string) => void;
}

function RiskSecurityInput(props: Props) {
    const {
        value,
        error: errorFromProps,
        onChange,
        onRemove,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleFieldChange = useCallback(
        (
            fieldValue: string | undefined,
            fieldName: 'risk' | 'mitigation',
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    return (
        <RemovableItem
            name={value.client_id}
            onRemove={onRemove}
            removeLabel={strings.drefOperationalUpdateFormDeleteRisk}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <TextArea
                    name="risk"
                    label={strings.drefFormRiskSecurityRiskLabel}
                    value={value.risk}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.risk)}
                    required
                />
                <TextArea
                    name="mitigation"
                    label={strings.drefFormRiskSecurityMitigationLabel}
                    value={value.mitigation}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.mitigation)}
                    required
                />
            </ListView>
        </RemovableItem>
    );
}

export default RiskSecurityInput;
