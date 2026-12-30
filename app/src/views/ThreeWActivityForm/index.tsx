import {
    useCallback,
    useRef,
    useState,
} from 'react';
import {
    useLocation,
    useParams,
} from 'react-router-dom';
import { LegendIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    Checklist,
    DataDisplay,
    DataDisplayList,
    DateInput,
    Dialog,
    FieldGroup,
    FormSection,
    InlineView,
    ListView,
    Message,
    RadioInput,
    SegmentInput,
    Text,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    injectClientId,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    listToGroupList,
    listToMap,
    mapToList,
    noOp,
    randomString,
    unique,
} from '@togglecorp/fujs';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    useForm,
} from '@togglecorp/toggle-form';

import ActivityEventSearchSelectInput, { type EventItem } from '#components/next/domain/ActivityEventSearchSelectInput';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DistrictSearchSelectInput, { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import FormFailedToLoadMessage from '#components/next/domain/FormFailedToLoadMessage';
import LanguageMismatchMessage from '#components/next/domain/LanguageMismatchMessage';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import NonEnglishFormCreationMessage from '#components/next/domain/NonEnglishFormCreationMessage';
import FormErrorAlert from '#components/next/FormErrorAlert';
import useValidationErrorAlert from '#components/next/FormErrorAlert/useValidationErrorAlert';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import { type GlobalEnums } from '#contexts/domain';
import useCountry from '#hooks/domain/useCountry';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useNationalSociety from '#hooks/domain/useNationalSociety';
import useAlert from '#hooks/useAlert';
import useRouting from '#hooks/useRouting';
import {
    type GoApiResponse,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import {
    matchArray,
    NUM,
    transformObjectError,
} from '#utils/restRequest/error';

import ActivitiesBySectorInput from './ActivitiesBySectorInput';
import schema, {
    type ActivityRequestBody,
    type ActivityRequestPostBody,
    type FormFields,
    type FormType,
} from './schema';

import i18n from './i18n.json';

type EruResponse = GoApiResponse<'/api/v2/eru/'>;

const defaultFormValues: FormType = {
    activity_lead: 'national_society',
};

type ProjectStatus = NonNullable<GlobalEnums['deployments_emergency_project_status']>[number];

function calculateStatus(
    startDate: string | undefined | null,
    endDate: string | undefined | null,
): ProjectStatus['key'] | undefined {
    if (isNotDefined(startDate)) {
        return undefined;
    }

    const start = new Date(startDate);
    const now = new Date();

    if (start.getTime() > now.getTime()) {
        return 'planned';
    }

    if (isDefined(endDate)) {
        const end = new Date(endDate);
        if (end.getTime() < now.getTime()) {
            return 'complete';
        }
    }

    return 'on_going';
}
const activityLeadKeySelector = (item: NonNullable<GlobalEnums['deployments_emergency_project_activity_lead']>[number]) => item.key;
const valueSelector = (item: { value: string }) => item.value;
const idSelector = (item: { id: number }) => item.id;
const deployedEruLabelSelector = (item: NonNullable<EruResponse['results']>[number]) => (
    item.eru_owner.national_society_country.society_name
);
const deployedEruDescriptionSelector = (item: NonNullable<EruResponse['results']>[number]) => (
    item.type_display
);
const titleSelector = (item: { title: string }) => item.title;

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    // NOTE: We are only showing has_no_data_on_people_reached after the user
    // submits for the first time. This is to force/enable user to add data
    const beforeSubmitRef = useRef(true);
    const formContentRef = useRef<HTMLDivElement>(null);

    const {
        value,
        setFieldValue,
        setValue,
        error: formError,
        setError: onErrorSet,
        validate,
    } = useForm(
        schema,
        { value: defaultFormValues },
        beforeSubmitRef,
    );
    const { activityId: activityIdFromParams } = useParams<{ activityId: string }>();
    const { state } = useLocation();
    const activityId = activityIdFromParams ?? state?.activityId as string | undefined;
    const [
        submitConfirmationShown,
        {
            setTrue: showSubmitConfirmation,
            setFalse: hideSubmitConfirmation,
        },
    ] = useBooleanState(false);
    const currentLanguage = useCurrentLanguage();

    const error = getErrorObject(formError);
    const [finalValues, setFinalValues] = useState<
        ActivityRequestBody | ActivityRequestPostBody | undefined
    >();

    const [eventOptions, setEventOptions] = useState<
        EventItem[] | undefined | null
    >([]);

    const [districtOptions, setDistrictOptions] = useState<
        DistrictItem[] | undefined | null
    >([]);

    const { response: selectedEventDetail } = useRequest({
        skip: isNotDefined(value.event),
        url: '/api/v2/event/{id}/',
        pathVariables: isDefined(value.event) ? {
            id: value.event,
        } : undefined,
    });

    const {
        pending: fetchingActivity,
        response: activityResponse,
        error: activityResponseError,
    } = useRequest({
        skip: isFalsyString(activityId),
        url: '/api/v2/emergency-project/{id}/',
        pathVariables: isTruthyString(activityId) ? {
            id: Number(activityId),
        } : undefined,
        onSuccess: (response) => {
            setDistrictOptions(response.districts_details);
            setEventOptions([{
                ...response.event_details,
                // FIXME: event dtype id is required inside event mini but
                // its not defined under event_detail of this response
                // This should be fixed in server
                dtype: { id: response.event_details?.dtype } as EventItem['dtype'],
            }]);

            // type Activity = NonNullable<(typeof value)['activities']>[number];
            setValue({
                ...response,
                sectors: unique(
                    response.activities?.map((activity) => activity.sector) ?? [],
                    (item) => item,
                ),
                activities: response.activities?.map((activity) => {
                    const val = injectClientId({
                        ...activity,
                        custom_supplies: mapToList(
                            activity.custom_supplies,
                            (item, key) => ({
                                client_id: randomString(),
                                supply_label: key,
                                supply_value: item,
                            }),
                        ),
                        supplies: mapToList(
                            activity.supplies,
                            (item, key) => ({
                                client_id: randomString(),
                                supply_action: key,
                                supply_value: item,
                            }),
                        ),
                        points: activity.points?.map(injectClientId),
                    });
                    return val;
                }),
            });
        },
    });

    const {
        deployments_emergency_project_status: projectStatusOptions,
        deployments_emergency_project_activity_lead: activityLeaderOptions,
    } = useGlobalEnums();

    const projectStatusOptionsMap = listToMap(
        projectStatusOptions,
        (d) => d.key,
        (d) => d.value,
    );

    const {
        response: erusResponse,
    } = useRequest({
        url: '/api/v2/eru/',
        query: {
            limit: 9999,
            deployed_to__isnull: false,
        },
    });

    const {
        response: optionsResponse,
    } = useRequest({
        url: '/api/v2/emergency-project/options/',
    });
    const alert = useAlert();
    const showValidationErrorAlert = useValidationErrorAlert();
    const { navigate } = useRouting();

    const {
        pending: createActivityPending,
        trigger: createActivity,
    } = useLazyRequest({
        url: '/api/v2/emergency-project/',
        method: 'POST',
        body: (ctx: ActivityRequestPostBody) => ctx,
        onSuccess: (response) => {
            alert.show(
                strings.alertMessageSuccessful,
                { variant: 'success' },
            );
            navigate(
                'threeWActivityDetail',
                { params: { activityId: response.id } },
            );
        },
        onFailure: (err) => {
            const {
                value: {
                    formErrors,
                    messageForNotification,
                },
                debugMessage,
            } = err;

            onErrorSet(transformObjectError(
                formErrors,
                (locations) => {
                    let match = matchArray(locations, ['activities', NUM, 'supplies', NUM]);
                    if (isDefined(match)) {
                        const [activity_index, supply_index] = match;
                        // eslint-disable-next-line max-len
                        return value?.activities?.[activity_index!]?.supplies?.[supply_index!]?.client_id;
                    }
                    match = matchArray(locations, ['activities', NUM, 'custom_supplies', NUM]);
                    if (isDefined(match)) {
                        const [activity_index, supply_index] = match;
                        // eslint-disable-next-line max-len
                        return value?.activities?.[activity_index!]?.custom_supplies?.[supply_index!]?.client_id;
                    }
                    match = matchArray(locations, ['activities', NUM, 'points', NUM]);
                    if (isDefined(match)) {
                        const [activity_index, point_index] = match;
                        // eslint-disable-next-line max-len
                        return value?.activities?.[activity_index!]?.points?.[point_index!]?.client_id;
                    }
                    match = matchArray(locations, ['activities', NUM]);
                    if (isDefined(match)) {
                        const [activity_index] = match;

                        return value?.activities?.[activity_index!]?.client_id;
                    }
                    return undefined;
                },
            ));

            alert.show(
                // FIXME: Add translations
                'Failed to create a response activity.',
                {
                    variant: 'danger',
                    description: messageForNotification,
                    debugMessage,
                },
            );
        },
    });

    const {
        pending: updateActivityPending,
        trigger: updateActivity,
    } = useLazyRequest({
        url: '/api/v2/emergency-project/{id}/',
        method: 'PATCH',
        body: (ctx: ActivityRequestBody) => ctx,
        pathVariables: {
            id: Number(activityId),
        },
        onSuccess: (response) => {
            alert.show(
                // FIXME: Add translations
                'Successfully updated activities',
                { variant: 'success' },
            );
            navigate(
                'threeWActivityDetail',
                { params: { activityId: response.id } },
            );
        },
        onFailure: (err) => {
            const {
                value: {
                    formErrors,
                    messageForNotification,
                },
                debugMessage,
            } = err;

            onErrorSet(transformObjectError(
                formErrors,
                (locations) => {
                    let match = matchArray(locations, ['activities', NUM, 'supplies', NUM]);
                    if (isDefined(match)) {
                        const [activity_index, supply_index] = match;
                        // eslint-disable-next-line max-len
                        return value?.activities?.[activity_index!]?.supplies?.[supply_index!]?.client_id;
                    }
                    match = matchArray(locations, ['activities', NUM, 'custom_supplies', NUM]);
                    if (isDefined(match)) {
                        const [activity_index, supply_index] = match;
                        // eslint-disable-next-line max-len
                        return value?.activities?.[activity_index!]?.custom_supplies?.[supply_index!]?.client_id;
                    }
                    match = matchArray(locations, ['activities', NUM, 'points', NUM]);
                    if (isDefined(match)) {
                        const [activity_index, point_index] = match;
                        // eslint-disable-next-line max-len
                        return value?.activities?.[activity_index!]?.points?.[point_index!]?.client_id;
                    }
                    match = matchArray(locations, ['activities', NUM]);
                    if (isDefined(match)) {
                        const [activity_index] = match;

                        return value?.activities?.[activity_index!]?.client_id;
                    }
                    return undefined;
                },
            ));

            alert.show(
                // FIXME: Add translations
                'Failed to update project activities',
                {
                    variant: 'danger',
                    description: messageForNotification,
                    debugMessage,
                },
            );
        },
    });

    const handleProjectCountryChange = useCallback(
        (val: number | undefined, name: 'country') => {
            setFieldValue(val, name);
            setFieldValue(undefined, 'districts');
        },
        [setFieldValue],
    );

    const activitiesBySector = listToGroupList(
        (value?.activities ?? []).filter((activity) => isDefined(activity.sector)),
        (activity) => activity.sector ?? 0,
        (activity, _, index) => ({
            ...activity,
            mainIndex: index,
        }),
    );

    const actionItemsBySector = listToGroupList(
        optionsResponse?.actions ?? [],
        (action) => action.sector,
        (action) => action,
    );

    const sectorOptionsMap = listToMap(
        optionsResponse?.sectors,
        (sector) => sector.id,
        (sector) => sector,
    );

    const actionOptionsMap = listToMap(
        optionsResponse?.actions,
        (action) => action.id,
        (action) => action,
    );

    const handleStartDateChange = useCallback(
        (newDate: string | undefined) => {
            setValue((oldVal) => {
                const status = calculateStatus(newDate, oldVal?.end_date);

                return {
                    ...oldVal,
                    start_date: newDate,
                    status,
                };
            }, true);
        },
        [setValue],
    );

    const handleEndDateChange = useCallback(
        (newDate: string | undefined) => {
            setValue((oldVal) => {
                const status = calculateStatus(oldVal?.start_date, newDate);

                return {
                    ...oldVal,
                    end_date: newDate,
                    status,
                };
            }, true);
        },
        [setValue],
    );

    const handleSectorsChange = useCallback(
        (newSectors: number[] | undefined) => {
            setValue((oldVal) => {
                const sectorValuesMap = listToMap(
                    oldVal?.sectors,
                    (item) => item,
                    () => true,
                );

                return {
                    ...oldVal,
                    sectors: newSectors,
                    // NOTE: removing all the activities of a sector when sector is removed
                    activities: oldVal
                        ?.activities
                        ?.filter(
                            (activity) => activity.sector && sectorValuesMap?.[activity.sector],
                        ),
                };
            }, true);
        },
        [setValue],
    );

    const handleSubmitClick = useCallback(
        () => {
            // NOTE: Before submit is used to show/hide has_no_data_on_people_reached
            // conditionally depending on whether or not user has input data on people
            // at the first submission. We are doing this to enable user to not set this
            // boolean
            beforeSubmitRef.current = false;

            const submit = createSubmitHandler(
                validate,
                onErrorSet,
                (valFromArgs) => {
                    formContentRef.current?.scrollIntoView();
                    const val = valFromArgs as FormFields;
                    const finalValue = {
                        ...val,
                        activities: val?.activities?.map((activity) => ({
                            ...activity,
                            custom_supplies: listToMap(
                                activity?.custom_supplies,
                                (item) => item.supply_label,
                                (item) => item.supply_value,
                            ),
                            supplies: listToMap(
                                activity?.supplies,
                                (item) => item.supply_action,
                                (item) => item.supply_value,
                            ),
                        })),
                    };
                    setFinalValues(finalValue);
                    showSubmitConfirmation();
                },
                () => {
                    formContentRef.current?.scrollIntoView();
                    showValidationErrorAlert();
                },
            );
            submit();
        },
        [
            beforeSubmitRef,
            validate,
            onErrorSet,
            formContentRef,
            setFinalValues,
            showSubmitConfirmation,
            showValidationErrorAlert,
        ],
    );

    const handleFinalSubmitClick = useCallback(
        () => {
            if (isNotDefined(finalValues)) {
                return;
            }
            if (isNotDefined(activityId)) {
                createActivity(finalValues as ActivityRequestPostBody);
            } else {
                updateActivity(finalValues as ActivityRequestBody);
            }
        },
        [finalValues, activityId, createActivity, updateActivity],
    );

    const countries = useCountry();
    const nationalSocieties = useNationalSociety();

    const selectedCountryDetail = countries?.find((country) => country.id === value?.country);

    const selectedNationalSocietyDetail = nationalSocieties?.find(
        (country) => country.id === value?.reporting_ns,
    );

    const selectedDeployedEruLabel = (() => {
        const selectedEru = erusResponse?.results?.find((eru) => eru.id === value?.deployed_eru);
        if (isNotDefined(selectedEru)) {
            return undefined;
        }
        return deployedEruLabelSelector(selectedEru);
    })();

    const disabled = fetchingActivity || createActivityPending || updateActivityPending;

    // TODO: Use content language from server if applicable
    // const contentOriginalLanguage = activityResponse
    //     ?.translation_module_original_language ?? 'en';
    const contentOriginalLanguage = 'en';

    const nonEnglishCreate = isNotDefined(activityId) && currentLanguage !== 'en';
    const languageMismatch = isDefined(activityId)
        && isDefined(activityResponse)
        && currentLanguage !== contentOriginalLanguage;
    const shouldHideForm = languageMismatch
        || nonEnglishCreate
        || fetchingActivity
        || isDefined(activityResponseError);

    const imContactEmail = selectedEventDetail?.emergency_response_contact_email ?? 'im@ifrc.org';

    return (
        <Page
            elementRef={formContentRef}
            title={strings.threeWFormTitle}
            heading={strings.threeWFormHeading}
            description={strings.threeWFormDescription}
            variant="form"
            disabled={disabled}
        >
            {fetchingActivity && (
                <Message pending />
            )}
            {nonEnglishCreate && (
                <NonEnglishFormCreationMessage />
            )}
            {languageMismatch && (
                <LanguageMismatchMessage
                    originalLanguage={contentOriginalLanguage}
                    selectedLanguage={currentLanguage}
                />
            )}
            {isDefined(activityResponseError) && (
                <FormFailedToLoadMessage
                    description={activityResponseError.value.messageForNotification}
                />
            )}
            {!shouldHideForm && (
                <>
                    <FormErrorAlert error={formError} />
                    <FormSection>
                        <FieldGroup
                            heading={strings.supportedOperationTitle}
                            description={strings.supportedOperationDescription}
                            required
                        >
                            <ActivityEventSearchSelectInput
                                name="event"
                                ariaLabel={strings.supportedOperationTitle}
                                value={value.event}
                                onChange={setFieldValue}
                                error={getErrorString(error?.event)}
                                options={eventOptions}
                                onOptionsChange={setEventOptions}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.countryProvinceTitle}
                            description={strings.countryProvinceDescription}
                            layoutOptions={{ numPreferredColumns: 2 }}
                            required
                        >
                            <CountrySelectInput
                                name="country"
                                label={strings.countryLabel}
                                value={value.country}
                                onChange={handleProjectCountryChange}
                                error={getErrorString(error?.country)}
                                required
                            />
                            <DistrictSearchSelectInput
                                name="districts"
                                label={strings.regionProvinceLabel}
                                multiple
                                withSelectAllButton
                                countryId={value.country}
                                options={districtOptions}
                                onOptionsChange={setDistrictOptions}
                                value={value.districts}
                                onChange={setFieldValue}
                                error={getErrorString(error?.districts)}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.estimateDateTitle}
                            description={(
                                <>
                                    <p>{strings.estimateDateDescriptionOne}</p>
                                    <p>{strings.estimateDateDescriptionTwo}</p>
                                </>
                            )}
                            layoutOptions={{ numPreferredColumns: 2 }}
                        >
                            <DateInput
                                name="start_date"
                                label={strings.startDateLabel}
                                value={value.start_date}
                                onChange={handleStartDateChange}
                                error={getErrorString(error?.start_date)}
                                required
                            />
                            <DateInput
                                name="end_date"
                                label={strings.endDateLabel}
                                value={value.end_date}
                                onChange={handleEndDateChange}
                                error={getErrorString(error?.end_date)}
                                required
                            />
                            <TextInput
                                name={undefined}
                                label={strings.projectStatusLabel}
                                value={isDefined(value.status)
                                    ? projectStatusOptionsMap?.[value.status]
                                    : undefined}
                                onChange={noOp}
                                readOnly
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.activityDescriptionTitle}
                            required
                        >
                            <TextInput
                                name="title"
                                ariaLabel={strings.activityDescriptionTitle}
                                value={value.title}
                                onChange={setFieldValue}
                                error={getErrorString(error?.title)}
                                placeholder={strings.enterDescriptionPlaceholder}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.leadingActivityTitle}
                            required
                        >
                            <SegmentInput
                                name="activity_lead"
                                ariaLabel={strings.leadingActivityTitle}
                                options={activityLeaderOptions}
                                keySelector={activityLeadKeySelector}
                                labelSelector={valueSelector}
                                value={value.activity_lead}
                                onChange={setFieldValue}
                                error={getErrorString(error?.activity_lead)}
                            />
                        </FieldGroup>
                        {value.activity_lead === 'national_society' && (
                            <>
                                <FieldGroup
                                    heading={strings.nationalSocietyInputTitle}
                                    description={strings.nationalSocietyInputDescription}
                                    required
                                >
                                    <NationalSocietySelectInput
                                        name="reporting_ns"
                                        ariaLabel={strings.nationalSocietyInputTitle}
                                        value={value.reporting_ns}
                                        onChange={setFieldValue}
                                        error={getErrorString(error?.reporting_ns)}
                                    />
                                </FieldGroup>
                                <FieldGroup
                                    heading={strings.contactInformationTitle}
                                    description={strings.contactInformationDescription}
                                    layoutOptions={{ numPreferredColumns: 3 }}
                                    required
                                >
                                    <TextInput
                                        name="reporting_ns_contact_name"
                                        label={strings.nsNameLabel}
                                        value={value.reporting_ns_contact_name}
                                        onChange={setFieldValue}
                                        error={getErrorString(error?.reporting_ns_contact_name)}
                                        required
                                    />
                                    <TextInput
                                        name="reporting_ns_contact_role"
                                        label={strings.nsRoleLabel}
                                        value={value.reporting_ns_contact_role}
                                        onChange={setFieldValue}
                                        error={getErrorString(error?.reporting_ns_contact_role)}
                                        required
                                    />
                                    <TextInput
                                        name="reporting_ns_contact_email"
                                        label={strings.nsEmailLabel}
                                        value={value.reporting_ns_contact_email}
                                        onChange={setFieldValue}
                                        error={getErrorString(error?.reporting_ns_contact_email)}
                                        required
                                    />
                                </FieldGroup>
                            </>
                        )}
                        {value.activity_lead === 'deployed_eru' && (
                            <FieldGroup
                                heading={strings.eruDeployedTitle}
                                description={strings.eruDeployedDescription}
                                required
                            >
                                <RadioInput
                                    name="deployed_eru"
                                    ariaLabel={strings.eruDeployedTitle}
                                    options={erusResponse?.results}
                                    keySelector={idSelector}
                                    labelSelector={deployedEruLabelSelector}
                                    descriptionSelector={deployedEruDescriptionSelector}
                                    value={value.deployed_eru}
                                    onChange={setFieldValue}
                                    error={getErrorString(error?.deployed_eru)}
                                    layout="grid"
                                    layoutOptions={{ numPreferredColumns: 3 }}
                                />
                            </FieldGroup>
                        )}
                    </FormSection>
                    <FormSection heading={strings.activityReportingHeading}>
                        <FieldGroup
                            heading={strings.actionTakenTitle}
                            description={strings.actionTakenDescription}
                            error={getErrorString(error?.activities)}
                        >
                            <Checklist
                                name="sectors"
                                ariaLabel={strings.actionTakenTitle}
                                options={optionsResponse?.sectors}
                                keySelector={idSelector}
                                labelSelector={titleSelector}
                                value={value.sectors}
                                onChange={handleSectorsChange}
                                error={getErrorString(error?.sectors)}
                                layout="grid"
                                layoutOptions={{ numPreferredColumns: 3 }}
                            />
                        </FieldGroup>
                        {value.sectors?.map((sector) => (
                            <ActivitiesBySectorInput
                                key={sector}
                                sectorKey={sector}
                                sectorDetails={sectorOptionsMap?.[sector]}
                                activities={activitiesBySector?.[sector]}
                                setValue={setValue}
                                disabled={disabled}
                                error={formError}
                                setFieldValue={setFieldValue}
                                actions={actionItemsBySector?.[sector]}
                            />
                        ))}
                    </FormSection>
                    <ListView layoutOptions={{ align: 'center' }}>
                        <Button
                            name={undefined}
                            onClick={handleSubmitClick}
                            type="submit"
                        >
                            {strings.submitButton}
                        </Button>
                    </ListView>
                </>
            )}
            {submitConfirmationShown && (
                <Dialog
                    heading={strings.monitoring3wHeading}
                    description={resolveToString(
                        strings.confirmationDescription,
                        { event: selectedEventDetail?.name ?? '--' },
                    )}
                    onClose={hideSubmitConfirmation}
                    footer={(
                        // FIXME: insert link inside translation
                        <Text>
                            {strings.noteHeading}
                            {' '}
                            <Link
                                href={`mailto:${imContactEmail}`}
                                variant="underline"
                            >
                                {imContactEmail}
                            </Link>
                        </Text>
                    )}
                    footerActions={(
                        <Button
                            name={undefined}
                            onClick={handleFinalSubmitClick}
                            disabled={disabled}
                        >
                            {strings.submitButton}
                        </Button>
                    )}
                >
                    <DataDisplayList variant="strong-value">
                        <DataDisplay
                            label={strings.countryLabel}
                            value={selectedCountryDetail?.name}
                        />
                        <DataDisplay
                            label={strings.startDateLabel}
                            value={value.start_date}
                            valueType="date"
                        />
                        <DataDisplay
                            label={strings.leadingActivityTitle}
                            value={value.activity_lead === 'deployed_eru'
                                ? selectedDeployedEruLabel
                                : selectedNationalSocietyDetail?.society_name}
                        />
                        <DataDisplay
                            label={strings.actionTakenLabel}
                            layout="block"
                            value={(
                                <ListView
                                    layout="block"
                                    spacing="sm"
                                >
                                    {value.sectors?.map((sectorId) => (
                                        <ListView
                                            key={sectorId}
                                            layout="block"
                                            spacing="xs"
                                        >
                                            <Text>
                                                {sectorOptionsMap?.[sectorId]?.title ?? '---'}
                                            </Text>
                                            {value.activities?.filter(
                                                (activity) => (
                                                    activity.sector === sectorId
                                                    && isDefined(activity.action)
                                                ),
                                            ).map((activity) => (
                                                <InlineView
                                                    key={activity.client_id}
                                                    before={<LegendIcon />}
                                                    spacing="xs"
                                                >
                                                    {isDefined(activity.action)
                                                        ? (actionOptionsMap?.[activity.action]?.title ?? '---')
                                                        : undefined}
                                                </InlineView>
                                            ))}
                                        </ListView>
                                    ))}
                                </ListView>
                            )}
                        />
                    </DataDisplayList>
                </Dialog>
            )}
        </Page>
    );
}

Component.displayName = 'ThreeWActivityForm';
