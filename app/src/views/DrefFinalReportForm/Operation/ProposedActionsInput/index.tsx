import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    FieldGroup,
    Image,
    InlineView,
    ListView,
    NumberInput,
    SelectInput,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type ObjectVisibility,
} from '@togglecorp/toggle-form';

import earlyActionsLogo from '#assets/icons/early_actions.svg';
import earlyResponseLogo from '#assets/icons/early_response.svg';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import {
    EARLY_ACTION,
    EARLY_RESPONSE,
} from '../../common';
import { type PartialFinalReport } from '../../schema';
import ActivitiesInput from './ActivitiesInput';

import i18n from './i18n.json';

type ProposedActionsFormFields = NonNullable<PartialFinalReport['proposed_action']>[number];
type ActivityOptions = NonNullable<GoApiResponse<'/api/v2/primarysector'>>[number];

function sectorLabelSelector(option: ActivityOptions) {
    return option.label;
}

function sectorKeySelector(option: ActivityOptions) {
    return option.key;
}

interface Props {
    value: ProposedActionsFormFields;
    visibility: ObjectVisibility<ProposedActionsFormFields> | undefined;
    readOnly: boolean;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<ProposedActionsFormFields> | undefined;
    onChange: (clientId: string, value: ProposedActionsFormFields) => void;
    disabled?: boolean;
}

function ProposedActionsInput(props: Props) {
    const {
        value,
        visibility,
        readOnly,
        error: errorFromProps,
        onChange,
        disabled,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const {
        pending: activityOptionPending,
        response: activityOptionResponse,
    } = useRequest({
        url: '/api/v2/primarysector',
    });

    const [
        selectedSector,
        setSelectedSector,
    ] = useState<ActivityOptions['key'] | undefined>();

    const handleFieldChange = useCallback(
        <K extends keyof ProposedActionsFormFields>(
            fieldValue: ProposedActionsFormFields[K],
            fieldName: K,
        ) => {
            onChange(value.client_id, { ...value, [fieldName]: fieldValue });
        },
        [onChange, value],
    );

    const activities = useRepeatableList(
        'activities' as const,
        value.activities,
        handleFieldChange,
    );
    const activitiesError = getErrorObject(error?.activities);

    const handleActivityAddButtonClick = useCallback(
        () => {
            activities.add({ sector: selectedSector });
            setSelectedSector(undefined);
        },
        [activities, selectedSector, setSelectedSector],
    );

    const activityFilteredOptions = useMemo(
        () => activityOptionResponse?.filter(
            (option) => !value.activities?.some((activity) => activity.sector === option.key),
        ),
        [activityOptionResponse, value],
    );

    const isRequired = value.proposed_type === EARLY_ACTION;

    let proposedActionType: { imgSrc: string, label: string } | undefined;
    if (value.proposed_type === EARLY_ACTION) {
        proposedActionType = {
            imgSrc: earlyActionsLogo,
            label: strings.drefFormProposedEarlyActionLabel,
        };
    } else if (value.proposed_type === EARLY_RESPONSE) {
        proposedActionType = {
            imgSrc: earlyResponseLogo,
            label: strings.drefFormProposedEarlyResponseLabel,
        };
    }

    if (!proposedActionType) {
        return null;
    }

    return (
        <FieldGroup
            heading={proposedActionType.label}
            description={(
                <Image
                    src={proposedActionType.imgSrc}
                    alt={proposedActionType.label}
                    size="sm"
                    withContainedFit
                    withoutBackground
                />
            )}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <NumberInput
                    name="total_budget"
                    label={strings.drefFormProposedActionBudgetLabel}
                    value={value.total_budget}
                    onChange={handleFieldChange}
                    error={getErrorString(error?.total_budget)}
                    required
                />
            </ListView>
            {visibility?.activities && !readOnly && (
                <InlineView
                    alignItems="end"
                    after={(
                        <Button
                            name={undefined}
                            onClick={handleActivityAddButtonClick}
                            disabled={isNotDefined(selectedSector) || disabled}
                        >
                            {strings.drefFormAddProposedActionLabel}
                        </Button>
                    )}
                >
                    <SelectInput
                        name={undefined}
                        label={strings.drefFormProposedActionSectorLabel}
                        options={activityFilteredOptions}
                        keySelector={sectorKeySelector}
                        labelSelector={sectorLabelSelector}
                        value={selectedSector}
                        onChange={setSelectedSector}
                        error={getErrorString(error?.activities)}
                        disabled={disabled || activityOptionPending}
                        required={isRequired}
                    />
                </InlineView>
            )}
            {visibility?.activities && value.activities?.map((activity) => (
                <ActivitiesInput
                    key={activity.client_id}
                    value={activity}
                    onChange={activities.update}
                    onRemove={activities.remove}
                    error={getErrorObject(activitiesError?.[activity.client_id])}
                    activityOptions={activityOptionResponse}
                />
            ))}
        </FieldGroup>
    );
}

export default ProposedActionsInput;
