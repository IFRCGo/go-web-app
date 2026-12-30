import { useCallback } from 'react';
import { AddLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Checkbox,
    FieldGroup,
    FormSection,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    listToMap,
    randomString,
} from '@togglecorp/fujs';
import {
    type ArrayVisibility,
    type EntriesAsList,
    type Error,
    getErrorObject,
    type SetBaseValueArg,
    useFormArray,
} from '@togglecorp/toggle-form';

import { type GoApiResponse } from '#utils/restRequest';

import {
    type FormType,
    type PartialActivityItem,
} from '../schema';
import ActivityInput from './ActivityInput';

import i18n from './i18n.json';

type Options = GoApiResponse<'/api/v2/emergency-project/options/'>;

interface Props {
    sectorKey: number;
    activities: (PartialActivityItem & { mainIndex: number })[] | undefined;
    actions: Options['actions'] | undefined;
    sectorDetails: Options['sectors'][number] | undefined;
    setValue: (value: SetBaseValueArg<FormType>, partialUpdate?: boolean) => void;
    error?: Error<FormType>;
    visibility: ArrayVisibility<PartialActivityItem> | undefined;
    setFieldValue: (...entries: EntriesAsList<FormType>) => void;
    disabled?: boolean;
}

function ActivitiesBySectorInput(props: Props) {
    const {
        error,
        sectorKey,
        sectorDetails,
        activities,
        actions,
        setValue,
        setFieldValue,
        disabled,
        visibility,
    } = props;

    const strings = useTranslation(i18n);

    const selectedActions = listToMap(
        activities?.map((activity) => activity.action).filter(isDefined),
        (item) => item,
        () => true,
    );

    const handleActionCheckboxChange = useCallback(
        (_: boolean, actionId: number) => {
            setValue((oldValues) => {
                const activityIndex = oldValues?.activities?.findIndex(
                    (activity) => activity.action === actionId,
                );
                let newActivities = [...(oldValues?.activities ?? [])];
                if (isNotDefined(activityIndex) || activityIndex === -1) {
                    newActivities = [
                        ...newActivities,
                        {
                            client_id: randomString(),
                            is_simplified_report: true,
                            people_households: 'people',
                            sector: sectorKey,
                            action: actionId,
                        },
                    ];
                } else {
                    newActivities.splice(activityIndex, 1);
                }
                return ({
                    ...oldValues,
                    activities: newActivities,
                });
            }, true);
        },
        [setValue, sectorKey],
    );

    const handleCustomActivityAdd = useCallback(
        () => {
            setValue((oldValues) => {
                const newActivities = [
                    ...(oldValues?.activities ?? []),
                    {
                        client_id: randomString(),
                        is_simplified_report: true,
                        people_households: 'people',
                        sector: sectorKey,
                    },
                ];
                return ({
                    ...oldValues,
                    activities: newActivities,
                });
            }, true);
        },
        [setValue, sectorKey],
    );

    const handleItemRemove = useCallback(
        (clientId: string) => {
            setValue((oldValues) => {
                const activityIndex = oldValues?.activities?.findIndex(
                    (activity) => activity.client_id === clientId,
                );
                const newActivities = [...(oldValues?.activities ?? [])];

                if (isDefined(activityIndex) && activityIndex !== -1) {
                    newActivities.splice(activityIndex, 1);
                }
                return ({
                    ...oldValues,
                    activities: newActivities,
                });
            }, true);
        },
        [setValue],
    );

    const actionsMap = listToMap(
        actions,
        (action) => action.id,
        (action) => action,
    );

    const actionActivities = activities?.filter((activity) => isDefined(activity.action));
    const customActivities = activities?.filter((activity) => isNotDefined(activity.action));

    const {
        setValue: setActivity,
    } = useFormArray<'activities', PartialActivityItem>(
        'activities',
        setFieldValue,
    );

    const activitiesError = getErrorObject(getErrorObject(error)?.activities);

    return (
        <FormSection
            heading={sectorDetails?.title}
            actions={(
                <Button
                    name={undefined}
                    onClick={handleCustomActivityAdd}
                    variant="tertiary"
                    before={<AddLineIcon />}
                    disabled={disabled}
                >
                    {strings.addCustomActivity}
                </Button>
            )}
        >
            <FieldGroup
                layoutOptions={{ numPreferredColumns: 3 }}
                withFullWidth
            >
                {actions?.map((action) => (
                    <Checkbox
                        key={action.id}
                        name={action.id}
                        label={action.title}
                        value={selectedActions?.[action.id]}
                        onChange={handleActionCheckboxChange}
                    />
                ))}
            </FieldGroup>
            {actionActivities?.map((activity) => (
                <ActivityInput
                    clientId={activity.client_id}
                    key={activity.client_id}
                    value={activity}
                    visibility={visibility?.[activity.client_id]}
                    onChange={setActivity}
                    mainIndex={activity.mainIndex}
                    sectorKey={sectorKey}
                    actionDetails={isDefined(activity.action)
                        ? actionsMap?.[activity.action]
                        : undefined}
                    error={activitiesError?.[activity.client_id]}
                    type="action"
                />
            ))}
            {customActivities?.map((activity, index) => (
                <ActivityInput
                    clientId={activity.client_id}
                    key={activity.client_id}
                    mainIndex={activity.mainIndex}
                    sectorKey={sectorKey}
                    value={activity}
                    visibility={visibility?.[activity.client_id]}
                    onChange={setActivity}
                    itemNumber={index + 1}
                    handleRemoveClick={handleItemRemove}
                    error={activitiesError?.[activity.client_id]}
                    type="custom"
                />
            ))}
        </FormSection>
    );
}

export default ActivitiesBySectorInput;
