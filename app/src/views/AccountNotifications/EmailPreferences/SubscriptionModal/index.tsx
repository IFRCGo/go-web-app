import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Alert,
    Button,
    Checklist,
    Dialog,
    ExpandableSection,
    FieldGroup,
    RadioInput,
    Switch,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToString,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
    listToMap,
} from '@togglecorp/fujs';
import {
    createSubmitHandler,
    getErrorObject,
    getErrorString,
    removeNull,
    useForm,
} from '@togglecorp/toggle-form';

import { type components } from '#generated/types';
import useCountry from '#hooks/domain/useCountry';
import { type DisasterType } from '#hooks/domain/useDisasterType';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useAlert from '#hooks/useAlert';
import {
    type GoApiBody,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import formSchema, {
    type PartialFormFields,
    type SubscriptionRequestBody,
} from './schema';

import i18n from './i18n.json';

type SubscriptionPostRequestBody = GoApiBody<'/api/v2/alert-subscription/{id}/', 'POST'>;
type AlertPerDayEnum = components['schemas']['NotificationsAlertPerDayEnum'];

// NOTE: "No limit" is offered next to the limits and clears the limit
const ALERT_PER_DAY_UNLIMITED = 'unlimited';
interface AlertPerDayOption {
    key: AlertPerDayEnum['key'] | typeof ALERT_PER_DAY_UNLIMITED;
    value: string;
}

function alertPerDayKeySelector(option: AlertPerDayOption) {
    return option.key;
}

const disasterTypeLabelSelector = (disasterType: Pick<DisasterType, 'id' | 'name'>) => disasterType.name ?? '?';

interface Props {
    onClose: () => void;
    subscriptionId?: number;
    userId: number;
}

function SubscriptionModal(props: Props) {
    const {
        onClose,
        subscriptionId,
        userId,
    } = props;

    const {
        notifications_alert_per_day: alertPerDayEnums,
        api_region_name: regionOptions,
    } = useGlobalEnums();

    const strings = useTranslation(i18n);
    const alert = useAlert();

    // NOTE: Email alerts only supports 3 disasters at the moment
    const disasterTypeOptions = useMemo(
        () => ([
            {
                id: 2,
                name: strings.earthquakeLabel,
            },
            {
                id: 4,
                name: strings.cycloneLabel,
            },
            {
                id: 12,
                name: strings.floodLabel,
            },
        ]),
        [strings],
    );

    const alertPerDayOptions = useMemo<AlertPerDayOption[]>(
        () => ([
            ...(alertPerDayEnums ?? []),
            { key: ALERT_PER_DAY_UNLIMITED, value: strings.unlimitedOptionValue },
        ]),
        [alertPerDayEnums, strings],
    );

    const defaultFormValue: PartialFormFields = useMemo(() => ({
        user: userId,
    }), [userId]);

    const {
        value,
        error: formError,
        validate,
        setValue,
        setFieldValue,
        setError,
        pristine,
    } = useForm(formSchema, { value: defaultFormValue });

    const error = getErrorObject(formError);

    const {
        pending: subscriptionDetailPending,
    } = useRequest<'/api/v2/alert-subscription/{id}/'>({
        skip: isNotDefined(subscriptionId),
        url: '/api/v2/alert-subscription/{id}/',
        pathVariables: subscriptionId ? { id: subscriptionId } : undefined,
        method: 'GET',
        onSuccess: (response) => {
            setValue(
                removeNull({
                    title: response?.title,
                    alert_per_day: response?.alert_per_day ?? undefined,
                    countries: response?.countries,
                    hazard_types: response?.hazard_types,
                    regions: response?.regions,
                    user: userId,
                }),
            );
        },
        onFailure: () => {
            alert.show(
                strings.updateFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const {
        trigger: updateSubscription,
        pending: updateSubscriptionPending,
    } = useLazyRequest({
        url: '/api/v2/alert-subscription/{id}/',
        method: 'PATCH',
        pathVariables: isDefined(subscriptionId)
            ? { id: subscriptionId }
            : undefined,
        body: (ctx: SubscriptionRequestBody) => ctx,
        onSuccess: () => {
            alert.show(
                strings.updateSuccessMessage,
                { variant: 'success' },
            );
            onClose();
        },
        onFailure: (err) => {
            const {
                value: {
                    formErrors,
                },
            } = err;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.updateFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const {
        trigger: createSubscription,
        pending: createSubscriptionPending,
    } = useLazyRequest({
        url: '/api/v2/alert-subscription/',
        method: 'POST',
        body: (ctx: SubscriptionPostRequestBody) => ctx,
        onSuccess: () => {
            alert.show(
                strings.createSuccessMessage,
                { variant: 'success' },
            );
            onClose();
        },
        onFailure: (err) => {
            const {
                value: {
                    formErrors,
                },
            } = err;

            setError(transformObjectError(formErrors, () => undefined));

            alert.show(
                strings.createFailureMessage,
                { variant: 'danger' },
            );
        },
    });

    const handleAlertPerDayChange = useCallback(
        (key: AlertPerDayOption['key']) => {
            // NOTE: Setting undefined as forms don't handle null values
            // Null value is required to set alert frequency to unlimited
            setFieldValue(key === ALERT_PER_DAY_UNLIMITED ? undefined : key, 'alert_per_day');
        },
        [setFieldValue],
    );

    const handleFinalSubmit = (formValues: PartialFormFields) => {
        // NOTE: an unset limit is sent as null, which means no limit
        const alertPerDay = isNotDefined(formValues.alert_per_day)
            ? null
            : formValues.alert_per_day;

        if (isDefined(subscriptionId)) {
            updateSubscription({
                ...formValues,
                alert_per_day: alertPerDay,
            } as SubscriptionRequestBody);
        } else {
            createSubscription({
                ...formValues,
                alert_per_day: alertPerDay,
            } as SubscriptionPostRequestBody);
        }
    };

    const handleUpdateButtonClick = createSubmitHandler(
        validate,
        setError,
        handleFinalSubmit,
    );

    const countries = useCountry();
    const countryDetailsById = useMemo(() => (
        listToMap(
            countries,
            ({ id }) => id,
        )
    ), [countries]);

    const regionGroupedCountries = useMemo(() => (
        listToGroupList(
            countries.map((country) => {
                const {
                    region,
                    ...other
                } = country;

                if (isNotDefined(region)) {
                    return undefined;
                }

                return {
                    ...other,
                    region,
                };
            }).filter(isDefined),
            (country) => country.region,
        )
    ), [countries]);

    const selectedCountriesIdMap = useMemo(() => (
        listToMap(
            value.countries,
            (countryId) => countryId,
            () => true,
        )
    ), [value.countries]);

    const selectedRegionIdMap = useMemo(() => (
        listToMap(
            value.regions,
            (regionId) => regionId,
            () => true,
        )
    ), [value.regions]);

    const updateRegionSelection = useCallback(
        (isSelected: boolean, region: number) => {
            setFieldValue(
                (selectedRegions: number[] | undefined = []) => {
                    const regionIndex = selectedRegions.findIndex(
                        (selectedRegion) => selectedRegion === region,
                    );

                    if (regionIndex === -1 && isSelected) {
                        return [
                            ...selectedRegions,
                            region,
                        ];
                    }
                    if (regionIndex === -1) {
                        return selectedRegions;
                    }
                    if (isSelected) {
                        return selectedRegions;
                    }

                    return selectedRegions.toSpliced(regionIndex, 1);
                },
                'regions' as const,
            );
        },
        [setFieldValue],
    );

    const updateCountrySelection = useCallback(
        (isSelected: boolean, country: number) => {
            setFieldValue(
                (selectedCountries: number[] | undefined = []) => {
                    const countryIndex = selectedCountries.findIndex(
                        (selectedCountry) => selectedCountry === country,
                    );

                    if (countryIndex === -1 && isSelected) {
                        return [
                            ...selectedCountries,
                            country,
                        ];
                    }

                    if (isSelected) {
                        return selectedCountries;
                    }

                    return selectedCountries.toSpliced(countryIndex, 1);
                },
                'countries' as const,
            );

            if (isSelected) {
                const countryDetails = countryDetailsById[country];
                if (isDefined(countryDetails?.region)) {
                    updateRegionSelection(false, countryDetails.region);
                }
            }
        },
        [setFieldValue, countryDetailsById, updateRegionSelection],
    );

    const formErrorMessage = getErrorString(formError);
    const regionSelectionError = [
        getErrorString(error?.regions),
        getErrorString(error?.countries),
    ].filter(isDefined).join(' ') || undefined;

    return (
        <Dialog
            heading={isDefined(subscriptionId)
                ? strings.editSubscriptionHeading
                : strings.addSubscriptionHeading}
            size="full"
            onClose={onClose}
            withoutCloseOnEscape
            pending={subscriptionDetailPending
                || updateSubscriptionPending
                || createSubscriptionPending}
            footerActions={(
                <>
                    <Button
                        name={undefined}
                        onClick={onClose}
                    >
                        {strings.cancelButtonLabel}
                    </Button>
                    <Button
                        name={undefined}
                        onClick={handleUpdateButtonClick}
                        variant="primary"
                        disabled={pristine
                            || updateSubscriptionPending
                            || createSubscriptionPending}
                    >
                        {strings.updateButtonLabel}
                    </Button>
                </>
            )}
        >
            {isDefined(formErrorMessage) && (
                <Alert
                    name="subscription-form-error"
                    status="negative"
                    heading={formErrorMessage}
                    withoutCloseButton
                />
            )}
            <FieldGroup>
                <TextInput
                    name="title"
                    label={strings.subscriptionTitleLabel}
                    placeholder={strings.subscriptionTitlePlaceholder}
                    value={value.title}
                    onChange={setFieldValue}
                    error={getErrorString(error?.title)}
                    required
                />
            </FieldGroup>
            <FieldGroup
                heading={strings.alertPerDayLabel}
                description={strings.alertPerDayDescription}
            >
                <RadioInput
                    name="alert_per_day"
                    ariaLabel={strings.alertPerDayLabel}
                    options={alertPerDayOptions}
                    keySelector={alertPerDayKeySelector}
                    labelSelector={stringValueSelector}
                    value={value.alert_per_day ?? ALERT_PER_DAY_UNLIMITED}
                    onChange={handleAlertPerDayChange}
                    error={getErrorString(error?.alert_per_day)}
                />
            </FieldGroup>
            <FieldGroup
                heading={strings.regionSelectionHeading}
                description={strings.regionSelectionDescription}
                error={regionSelectionError}
                required
            >
                {regionOptions?.map((region) => {
                    const regionCountries = regionGroupedCountries[region.key];
                    const numSelectedCountries = regionCountries?.filter(
                        (country) => !!selectedCountriesIdMap?.[country.id],
                    ).length ?? 0;
                    const hasSelectedCountries = numSelectedCountries > 0;
                    const countriesSelectedText = hasSelectedCountries
                        ? resolveToString(
                            strings.countriesSelectedLabel,
                            {
                                numCountries: numSelectedCountries,
                                countryLabel: numSelectedCountries > 1
                                    ? strings.countryLabelPlural
                                    : strings.countryLabelSingular,
                            },
                        )
                        : undefined;

                    return (
                        <ExpandableSection
                            key={region.key}
                            heading={region.value}
                            description={countriesSelectedText}
                            actions={(
                                <Switch
                                    name={region.key}
                                    ariaLabel={region.value}
                                    value={!!selectedRegionIdMap?.[region.key]
                                        || hasSelectedCountries}
                                    onChange={updateRegionSelection}
                                    disabled={hasSelectedCountries}
                                />
                            )}
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 5 }}
                        >
                            {regionCountries?.map((country) => (
                                <Switch
                                    key={country.id}
                                    name={country.id}
                                    label={country.name}
                                    value={selectedCountriesIdMap?.[country.id]}
                                    onChange={updateCountrySelection}
                                />
                            ))}
                        </ExpandableSection>
                    );
                })}
            </FieldGroup>
            <FieldGroup
                heading={strings.hazardTypeHeading}
                description={strings.hazardTypeDescription}
                required
            >
                <Checklist
                    name="hazard_types"
                    ariaLabel={strings.hazardTypeHeading}
                    options={disasterTypeOptions}
                    keySelector={numericIdSelector}
                    labelSelector={disasterTypeLabelSelector}
                    value={value.hazard_types}
                    onChange={setFieldValue}
                    error={getErrorString(error?.hazard_types)}
                />
            </FieldGroup>
        </Dialog>
    );
}

export default SubscriptionModal;
