import {
    useCallback,
    useMemo,
    useRef,
} from 'react';
import { createPortal } from 'react-dom';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    DataDisplay,
    Description,
    FieldGroup,
    FormSection,
    ListView,
    RepeatableList,
    TabPage,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    getVisibilityObject,
    useForm,
    useFormArray,
} from '@togglecorp/toggle-form';

import FormFailedToLoadMessage from '#components/next/domain/FormFailedToLoadMessage';
import FormErrorAlert from '#components/next/FormErrorAlert';
import Link from '#components/next/Link';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import { PER_PHASE_WORKPLAN } from '#utils/domain/per';
import { type PerProcessOutletContext } from '#utils/outletContext';
import {
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import {
    matchArray,
    NUM,
    transformObjectError,
} from '#utils/restRequest/error';

import AdditionalActionInput from './AdditionalActionInput';
import PrioritizedActionInput from './PrioritizedActionInput';
import {
    type PartialWorkPlan,
    type WorkPlanBody,
    workplanSchema,
} from './schema';

import i18n from './i18n.json';

const defaultValue: PartialWorkPlan = {};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { navigate } = useRouting();
    const alert = useAlert();
    const {
        fetchingStatus,
        statusResponse,
        actionDivRef,
        refetchStatusResponse,
        readOnly: readOnlyFromContext,
    } = useOutletContext<PerProcessOutletContext>();
    const formContentRef = useRef<HTMLDivElement>(null);

    const {
        value,
        visibility,
        validate,
        setFieldValue,
        setError,
        setValue,
        error: formError,
    } = useForm(
        workplanSchema,
        { value: defaultValue },
    );

    const id = statusResponse?.id;
    const prioritizationId = statusResponse?.prioritization;
    const workplanId = statusResponse?.workplan;

    const {
        pending: prioritizationPending,
        response: prioritizationResponse,
    } = useRequest({
        skip: isNotDefined(prioritizationId),
        url: '/api/v2/per-prioritization/{id}/',
        pathVariables: {
            id: Number(prioritizationId),
        },
    });

    const {
        pending: fetchingWorkPlan,
        response: workPlanResponse,
        error: workPlanResponseError,
    } = useRequest({
        skip: isNotDefined(workplanId),
        url: '/api/v2/per-work-plan/{id}/',
        pathVariables: {
            id: Number(workplanId),
        },
        onSuccess: (response) => {
            const {
                additional_action_responses,
                ...remainingWorkPlan
            } = response;

            setValue({
                ...remainingWorkPlan,
                additional_action_responses: additional_action_responses?.map(
                    (customResponse) => ({
                        ...customResponse,
                        client_id: String(customResponse.id),
                    }),
                ),
            });
        },
    });

    const componentResponseMapping = useMemo(
        () => (
            listToMap(
                value?.prioritized_action_responses ?? [],
                (componentResponse) => componentResponse.component,
                (componentResponse, _, index) => ({
                    index,
                    value: componentResponse,
                }),
            )
        ),
        [value?.prioritized_action_responses],
    );

    const {
        pending: savePerWorkPlanPending,
        trigger: savePerWorkPlan,
    } = useLazyRequest({
        url: '/api/v2/per-work-plan/{id}/',
        pathVariables: isDefined(workplanId)
            ? { id: workplanId }
            : undefined,
        method: 'PATCH',
        body: (ctx: WorkPlanBody) => ctx,
        onSuccess: (response) => {
            refetchStatusResponse();

            alert.show(
                strings.saveRequestSuccessMessage,
                { variant: 'success' },
            );

            if (response.is_draft === false) {
                navigate('accountMyFormsPer');
            }
        },
        onFailure: ({
            value: {
                messageForNotification,
                formErrors,
            },
            debugMessage,
        }) => {
            setError(transformObjectError(
                formErrors,
                (locations) => {
                    let match = matchArray(locations, ['prioritized_action_responses', NUM]);
                    if (isDefined(match)) {
                        const [response_index] = match;
                        return value?.prioritized_action_responses?.[response_index!]?.component;
                    }
                    match = matchArray(locations, ['additional_action_responses', NUM]);
                    if (isDefined(match)) {
                        const [response_index] = match;
                        return value?.additional_action_responses?.[response_index!]?.client_id;
                    }
                    return undefined;
                },
            ));
            alert.show(
                strings.saveRequestFailureMessage,
                {
                    variant: 'danger',
                    debugMessage,
                    description: messageForNotification,
                },
            );
        },
    });

    // FIXME: We might need to use useFormArrayWithEmptyCheck
    const {
        setValue: setComponentValue,
    } = useFormArray<'prioritized_action_responses', NonNullable<PartialWorkPlan['prioritized_action_responses']>[number]>(
        'prioritized_action_responses',
        setFieldValue,
    );

    const additionalActions = useRepeatableList(
        'additional_action_responses',
        value?.additional_action_responses,
        setFieldValue,
    );

    const handleSubmit = useCallback(
        (formValues: PartialWorkPlan) => {
            if (isNotDefined(workplanId)) {
                // eslint-disable-next-line no-console
                console.error('WorkPlan id not defined');
                return;
            }
            formContentRef.current?.scrollIntoView();

            // TODO: we might have to revisit this logic
            savePerWorkPlan({
                ...formValues,
                is_draft: formValues?.is_draft ?? true,
            } as WorkPlanBody);
        },
        [savePerWorkPlan, workplanId],
    );

    const handleFinalSubmit = useCallback(
        (formValues: PartialWorkPlan) => {
            if (isNotDefined(workplanId)) {
                // eslint-disable-next-line no-console
                console.error('WorkPlan id not defined');
                return;
            }
            formContentRef.current?.scrollIntoView();

            savePerWorkPlan({
                ...formValues,
                is_draft: false,
            } as WorkPlanBody);
        },
        [savePerWorkPlan, workplanId],
    );

    const handleFormError = useCallback(() => {
        formContentRef.current?.scrollIntoView();
    }, []);

    // FIXME(frozenhelium): toggle-form submit callbacks are ref-backed
    const handleSave = createSubmitHandler(
        validate,
        setError,
        // eslint-disable-next-line react-hooks/refs
        handleSubmit,
        // eslint-disable-next-line react-hooks/refs
        handleFormError,
    );
    const handleFinalizeWorkplan = createSubmitHandler(
        validate,
        setError,
        // eslint-disable-next-line react-hooks/refs
        handleFinalSubmit,
        // eslint-disable-next-line react-hooks/refs
        handleFormError,
    );

    const error = getErrorObject(formError);

    const dataPending = prioritizationPending
        || fetchingWorkPlan
        || fetchingStatus;

    const componentResponseError = getErrorObject(error?.prioritized_action_responses);
    const customComponentError = getErrorObject(error?.additional_action_responses);
    const componentErrorMessage = getErrorString(componentResponseError);

    const currentPerStep = statusResponse?.phase;
    const readOnlyMode = readOnlyFromContext
        || isNotDefined(currentPerStep)
        || currentPerStep < PER_PHASE_WORKPLAN;

    const disabled = dataPending || savePerWorkPlanPending;

    if (!dataPending && isNotDefined(workplanId)) {
        return (
            <FormFailedToLoadMessage
                description={strings.perWorkPlanResource}
            />
        );
    }

    return (
        <TabPage
            pending={dataPending}
            errored={isDefined(workPlanResponseError)}
            messages={{ errored: workPlanResponseError?.value.messageForNotification }}
            elementRef={formContentRef}
            disabled={disabled}
            readOnly={readOnlyMode}
        >
            {/* eslint-disable-next-line max-len */}
            {/* FIXME(frozenhelium): actionDivRef.current is read in render to mount the portal; valid DOM pattern */}
            {/* eslint-disable-next-line react-hooks/refs */}
            {actionDivRef?.current && createPortal(
                <Button
                    name={undefined}
                    onClick={handleSave}
                    disabled={dataPending || savePerWorkPlanPending || readOnlyMode}
                >
                    {strings.saveButtonLabel}
                </Button>,
                // eslint-disable-next-line react-hooks/refs
                actionDivRef.current,
            )}
            <FormErrorAlert error={formError} />
            <Card>
                <DataDisplay
                    label={strings.workPlanDate}
                    value={workPlanResponse?.overview_details?.workplan_development_date}
                    valueType="date"
                    variant="strong-value"
                />
                <ListView>
                    <DataDisplay
                        label={strings.perResponsibleLabel}
                        value={workPlanResponse?.overview_details?.ns_focal_point_name}
                        valueType="text"
                        description={workPlanResponse?.overview_details?.ns_focal_point_email}
                        variant="strong-value"
                    />
                    {isDefined(id) && (
                        <Link
                            to="perOverviewForm"
                            urlParams={{ perId: id }}
                            variant="secondary"
                        >
                            {strings.editResponsibleButtonLabel}
                        </Link>
                    )}
                </ListView>
            </Card>
            <FormSection
                heading={strings.prioritizedComponentsHeading}
            >
                {isDefined(componentErrorMessage) && (
                    <Description status="negative">{componentErrorMessage}</Description>
                )}
                {prioritizationResponse?.prioritized_action_responses?.map(
                    (componentResponse) => (
                        <PrioritizedActionInput
                            key={componentResponse.component}
                            index={componentResponseMapping[componentResponse.component]?.index}
                            value={componentResponseMapping[componentResponse.component]?.value}
                            visibility={getVisibilityObject(
                                visibility.prioritized_action_responses,
                            )?.[componentResponse.component]}
                            onChange={setComponentValue}
                            component={componentResponse.component_details}
                            error={componentResponseError?.[componentResponse.component]}
                        />
                    ),
                )}
            </FormSection>
            <FormSection
                heading={strings.actionsHeading}
            >
                <FieldGroup withFullWidth>
                    <RepeatableList
                        addLabel={strings.addActionButtonLabel}
                        onAdd={additionalActions.add}
                        error={getErrorString(customComponentError)}
                        messages={{ empty: strings.noActionsLabel }}
                    >
                        {value?.additional_action_responses?.map((customComponent, i) => (
                            <AdditionalActionInput
                                key={customComponent.client_id}
                                actionNumber={i + 1}
                                value={customComponent}
                                visibility={getVisibilityObject(
                                    visibility.additional_action_responses,
                                )?.[customComponent.client_id]}
                                onChange={additionalActions.update}
                                onRemove={additionalActions.remove}
                                error={customComponentError?.[customComponent.client_id]}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
            </FormSection>
            {value.is_draft !== false && (
                <ListView layoutOptions={{ align: 'end' }}>
                    <Button
                        name={undefined}
                        onConfirm={handleFinalizeWorkplan}
                        disabled={savePerWorkPlanPending || readOnlyMode}
                        confirmHeading={strings.confirmHeading}
                        confirmMessage={strings.confirmMessage}
                    >
                        {strings.saveAndFinalizeWorkPlan}
                    </Button>
                </ListView>
            )}
        </TabPage>
    );
}

Component.displayName = 'PerWorkPlanForm';
