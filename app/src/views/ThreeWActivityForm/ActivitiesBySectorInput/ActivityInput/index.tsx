import { useCallback } from 'react';
import { DeleteBinTwoLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    ExpandableSection,
    FieldGroup,
    ListView,
    NumberInput,
    RadioInput,
    RepeatableList,
    Switch,
    Text,
    TextArea,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    isTruthy,
    randomString,
} from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type ObjectVisibility,
    type SetValueArg,
    useFormArray,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type GlobalEnums } from '#contexts/domain';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { type GoApiResponse } from '#utils/restRequest';

import {
    type PartialActionSupplyItem,
    type PartialActivityItem,
    type PartialCustomSupplyItem,
    type PartialPointItem,
} from '../../schema';
import ActionSupplyInput from './ActionSupplyInput';
import CustomSupplyInput from './CustomSuppliesInput';
import DisaggregationInput from './DisaggregationInput';
import PointInput from './PointInput';

import i18n from './i18n.json';

type Options = GoApiResponse<'/api/v2/emergency-project/options/'>;
type PeopleHouseholdsOption = NonNullable<GlobalEnums['deployments_emergency_project_activity_people_households']>[number];

const peopleHouseholdsKeySelector = (item: PeopleHouseholdsOption) => item.key;
const peopleHouseholdsLabelSelector = (item: PeopleHouseholdsOption) => item.value;

function updateTotalCountChange(oldValue: PartialActivityItem): PartialActivityItem {
    if (
        isTruthy(oldValue?.male_count)
        || isTruthy(oldValue?.female_count)
    ) {
        const total = (oldValue.male_count ?? 0)
            + (oldValue.female_count ?? 0);

        return {
            ...oldValue,
            people_count: total,
        };
    }
    return oldValue;
}

type Props = {
    clientId: string;
    mainIndex: number;
    onChange: (value: SetValueArg<PartialActivityItem>, index: number) => void;
    error: Error<PartialActivityItem> | undefined;
    sectorKey: number;
    value: PartialActivityItem;
    visibility: ObjectVisibility<PartialActivityItem> | undefined;
} & ({
    type: 'custom';
    handleRemoveClick: (clientId: string) => void;
    itemNumber: number;
    actionDetails?: undefined;
} | {
    type: 'action';
    itemNumber?: undefined;
    actionDetails: Options['actions'][number] | undefined;
    handleRemoveClick?: undefined;
});

function ActivityInput(props: Props) {
    const {
        clientId,
        itemNumber,
        mainIndex,
        actionDetails,
        handleRemoveClick,
        onChange,
        sectorKey,
        error: errorFromProps,
        value,
        visibility,
        type,
    } = props;

    const strings = useTranslation(i18n);

    const setFieldValue = useFormObject(mainIndex, onChange, () => ({
        client_id: randomString(),
        action: actionDetails?.id,
        sector: sectorKey,
    }));

    const {
        deployments_emergency_project_activity_people_households: peopleHouseholdOptions,
    } = useGlobalEnums();

    const error = getErrorObject(errorFromProps);
    const rowError = getErrorString(errorFromProps);
    const peopleCountDisabled = isDefined(value?.male_count) || isDefined(value?.female_count);
    const genderDisaggregationDisabled = isDefined(value?.people_count)
        && isNotDefined(value?.male_count)
        && isNotDefined(value?.female_count);

    const isCashType = type === 'action' && !!actionDetails?.is_cash_type;
    const hasLocation = type === 'custom'
        || (type === 'action' && !actionDetails?.is_cash_type && !!actionDetails?.has_location);
    const hasActionSupplies = type === 'action'
        && !actionDetails?.is_cash_type
        && (actionDetails?.supplies_details?.length ?? 0) > 0;
    const hasCustomSupplies = type === 'custom'
        || (type === 'action' && !actionDetails?.is_cash_type);
    // NOTE: shown only when the user has not filled data on people reached
    const showNoDataOnPeopleReached = !!error?.has_no_data_on_people_reached
        || !!value?.has_no_data_on_people_reached;

    // NOTE: the switch reads "detailed reporting", the inverse of the simplified report
    const handleDetailedReportingChange = useCallback(
        (detailed: boolean) => {
            setFieldValue(!detailed, 'is_simplified_report');
        },
        [setFieldValue],
    );

    const handleMaleCountChange = useCallback(
        (newCount: number | undefined) => {
            onChange((oldValue) => (
                updateTotalCountChange({
                    ...oldValue,
                    client_id: oldValue?.client_id ?? randomString(),
                    male_count: newCount,
                })
            ), mainIndex);
        },
        [onChange, mainIndex],
    );

    const handleFemaleCountChange = useCallback(
        (newCount: number | undefined) => {
            onChange((oldValue) => (
                updateTotalCountChange({
                    ...oldValue,
                    client_id: oldValue?.client_id ?? randomString(),
                    female_count: newCount,
                })
            ), mainIndex);
        },
        [onChange, mainIndex],
    );

    const {
        setValue: setPoint,
        removeValue: removePoint,
    } = useFormArray<'points', PartialPointItem>(
        'points',
        setFieldValue,
    );

    const handleAddPointButtonClick = useCallback(
        () => {
            onChange((oldValues) => ({
                ...oldValues,
                client_id: oldValues?.client_id ?? randomString(),
                points: [
                    ...(oldValues?.points ?? []),
                    { client_id: randomString() },
                ],
            }), mainIndex);
        },
        [onChange, mainIndex],
    );

    const {
        setValue: setCustomSupply,
        removeValue: removeCustomSupply,
    } = useFormArray<'custom_supplies', PartialCustomSupplyItem>(
        'custom_supplies',
        setFieldValue,
    );

    const handleAddCustomSupplyClick = useCallback(
        () => {
            onChange((oldValues) => ({
                ...oldValues,
                client_id: oldValues?.client_id ?? randomString(),
                custom_supplies: [
                    ...(oldValues?.custom_supplies ?? []),
                    { client_id: randomString() },
                ],
            }), mainIndex);
        },
        [onChange, mainIndex],
    );

    const {
        setValue: setActionSupply,
        removeValue: removeActionSupply,
    } = useFormArray<'supplies', PartialActionSupplyItem>(
        'supplies',
        setFieldValue,
    );

    const handleAddActionSupplyClick = useCallback(
        () => {
            onChange((oldValues) => ({
                ...oldValues,
                client_id: oldValues?.client_id ?? randomString(),
                supplies: [
                    ...(oldValues?.supplies ?? []),
                    { client_id: randomString() },
                ],
            }), mainIndex);
        },
        [onChange, mainIndex],
    );

    const pointsError = getErrorObject(error?.points);
    const suppliesError = getErrorObject(error?.supplies);
    const customSuppliesError = getErrorObject(error?.custom_supplies);

    return (
        <ExpandableSection
            heading={type === 'custom' ? `${strings.customActivityHeading} #${itemNumber}` : actionDetails?.title}
            description={actionDetails?.description}
            actions={type === 'custom' && (
                <Button
                    name={clientId}
                    onClick={handleRemoveClick}
                    variant="tertiary"
                    before={<DeleteBinTwoLineIcon />}
                >
                    {strings.deleteButton}
                </Button>
            )}
        >
            {isDefined(rowError) && (
                <Description status="negative">{rowError}</Description>
            )}
            {visibility?.custom_action && (
                <TextInput
                    name="custom_action"
                    label={strings.activityTitleLabel}
                    value={value?.custom_action}
                    onChange={setFieldValue}
                    error={getErrorString(error?.custom_action)}
                />
            )}
            <Switch
                name="is_simplified_report"
                label={strings.detailedReportingLabel}
                value={!value?.is_simplified_report}
                onChange={handleDetailedReportingChange}
                error={getErrorString(error?.is_simplified_report)}
            />
            {visibility?.people_households && (
                <RadioInput
                    name="people_households"
                    ariaLabel={strings.peopleHouseholdsLabel}
                    options={peopleHouseholdOptions}
                    keySelector={peopleHouseholdsKeySelector}
                    labelSelector={peopleHouseholdsLabelSelector}
                    value={value?.people_households}
                    onChange={setFieldValue}
                    error={getErrorString(error?.people_households)}
                    required
                />
            )}
            {visibility?.household_count && (
                <NumberInput
                    name="household_count"
                    label={strings.householdsCountLabel}
                    value={value?.household_count}
                    onChange={setFieldValue}
                    error={getErrorString(error?.household_count)}
                />
            )}
            {visibility?.people_count && (
                <ListView layoutOptions={{ wrap: true }}>
                    <NumberInput
                        name="people_count"
                        label={strings.peopleCountLabel}
                        value={value?.people_count}
                        onChange={setFieldValue}
                        error={getErrorString(error?.people_count)}
                        disabled={peopleCountDisabled || undefined}
                    />
                    <Text>{strings.rowOrLabel}</Text>
                    <NumberInput
                        name="male_count"
                        label={strings.maleCountLabel}
                        value={value?.male_count}
                        onChange={handleMaleCountChange}
                        error={getErrorString(error?.male_count)}
                        disabled={genderDisaggregationDisabled || undefined}
                    />
                    <NumberInput
                        name="female_count"
                        label={strings.femaleCountLabel}
                        value={value?.female_count}
                        onChange={handleFemaleCountChange}
                        error={getErrorString(error?.female_count)}
                        disabled={genderDisaggregationDisabled || undefined}
                    />
                </ListView>
            )}
            {visibility?.male_0_1_count && (
                <DisaggregationInput
                    value={value}
                    error={error}
                    setFieldValue={setFieldValue}
                />
            )}
            {showNoDataOnPeopleReached && (
                <Switch
                    name="has_no_data_on_people_reached"
                    label={strings.peopleReachedLabel}
                    value={value?.has_no_data_on_people_reached}
                    onChange={setFieldValue}
                    error={getErrorString(error?.has_no_data_on_people_reached)}
                />
            )}
            {isCashType && (
                <ListView layoutOptions={{ wrap: true }}>
                    <NumberInput
                        name="beneficiaries_count"
                        label={strings.beneficiariesCountLabel}
                        value={value?.beneficiaries_count}
                        onChange={setFieldValue}
                        error={getErrorString(error?.beneficiaries_count)}
                    />
                    <NumberInput
                        name="amount"
                        label={strings.amountLabel}
                        value={value?.amount}
                        onChange={setFieldValue}
                        error={getErrorString(error?.amount)}
                    />
                </ListView>
            )}
            {visibility?.point_count && hasLocation && (
                <NumberInput
                    name="point_count"
                    label={strings.pointCountLabel}
                    value={value?.point_count}
                    onChange={setFieldValue}
                    error={getErrorString(error?.point_count)}
                />
            )}
            {visibility?.points && hasLocation && (
                <FieldGroup heading={strings.locationsContainerHeading}>
                    <RepeatableList
                        addLabel={strings.addLocationButtonLabel}
                        onAdd={handleAddPointButtonClick}
                        error={getErrorString(error?.points)}
                    >
                        {value?.points?.map((point, index) => (
                            <PointInput
                                key={point.client_id}
                                index={index}
                                value={point}
                                onChange={setPoint}
                                onRemove={removePoint}
                                error={getErrorObject(pointsError?.[point.client_id])}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
            )}
            {hasActionSupplies && (
                <FieldGroup heading={strings.suppliesContainerHeading}>
                    <RepeatableList
                        addLabel={strings.addActionButtonLabel}
                        onAdd={handleAddActionSupplyClick}
                        error={getErrorString(error?.supplies)}
                    >
                        {value?.supplies?.map((supply, index) => (
                            <ActionSupplyInput
                                key={supply.client_id}
                                index={index}
                                value={supply}
                                options={actionDetails?.supplies_details}
                                onChange={setActionSupply}
                                onRemove={removeActionSupply}
                                error={getErrorObject(suppliesError?.[supply.client_id])}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
            )}
            {hasCustomSupplies && (
                <FieldGroup heading={strings.customSuppliesContainerHeading}>
                    <RepeatableList
                        addLabel={strings.addCustomSupplyButtonTitle}
                        onAdd={handleAddCustomSupplyClick}
                        error={getErrorString(error?.custom_supplies)}
                    >
                        {value?.custom_supplies?.map((supply, index) => (
                            <CustomSupplyInput
                                key={supply.client_id}
                                index={index}
                                value={supply}
                                onChange={setCustomSupply}
                                onRemove={removeCustomSupply}
                                error={getErrorObject(customSuppliesError?.[supply.client_id])}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
            )}
            <TextArea
                name="details"
                label={strings.activityDetailsLabel}
                value={value?.details}
                onChange={setFieldValue}
                error={getErrorString(error?.details)}
            />
        </ExpandableSection>
    );
}

export default ActivityInput;
