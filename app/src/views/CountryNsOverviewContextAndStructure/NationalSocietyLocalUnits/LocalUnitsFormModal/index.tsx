import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Alert,
    Button,
    DateDisplay,
    DateInput,
    Dialog,
    ListView,
    Section,
    SelectInput,
    Switch,
    Text,
    TextArea,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
    resolveToString,
    stringNameSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    getErrorObject,
    getErrorString,
    getVisibilityObject,
    useForm,
    useFormObject,
} from '@togglecorp/toggle-form';

import BaseMapPointInput from '#components/domain/BaseMapPointInput';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import useAuth from '#hooks/domain/useAuth';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import usePermissions from '#hooks/domain/usePermissions';
import useAlert from '#hooks/useAlert';
import { VISIBILITY_PUBLIC } from '#utils/constants';
import { getUserName } from '#utils/domain/user';
import { type CountryOutletContext } from '#utils/outletContext';
import {
    type GoApiBody,
    type GoApiResponse,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import { transformObjectError } from '#utils/restRequest/error';

import {
    EXTERNALLY_MANAGED,
    injectClientIdToResponse,
    PENDING_VALIDATION,
    UNVALIDATED,
    VALIDATED,
} from '../common';
import LocalUnitStatus from '../LocalUnitStatus';
import LocalUnitValidateButton from '../LocalUnitValidateButton';
import LocalUnitValidateModal from '../LocalUnitValidateModal';
import LocalUnitViewModal from '../LocalUnitViewModal';
import HealthFields from './HealthFields';
import schema, { type PartialLocalUnits } from './schema';

import i18n from './i18n.json';

type LocalUnitsCreateBody = GoApiBody<'/api/v2/local-units/', 'POST'>;
type LocalUnitsUpdateBody = GoApiBody<'/api/v2/local-units/{id}/', 'PATCH'>;

type LocalUnitResponse = NonNullable<GoApiResponse<'/api/v2/local-units/{id}/'>>;
type VisibilityOptions = NonNullable<GoApiResponse<'/api/v2/global-enums/'>['api_visibility_choices']>[number]

type HealthLocalUnitFormFields = NonNullable<PartialLocalUnits['health']>;

const visibilityKeySelector = (option: VisibilityOptions) => option.key;

interface Props {
    localUnitId?: number;
    readOnly?: boolean;
    setReadOnly?: React.Dispatch<React.SetStateAction<boolean>>;
    onClose: (shouldUpdate?: boolean) => void;
}

function LocalUnitsFormModal(props: Props) {
    const {
        onClose,
        localUnitId,
        readOnly: readOnlyFromProps,
        setReadOnly,
    } = props;

    const strings = useTranslation(i18n);
    const alert = useAlert();
    const { isAuthenticated } = useAuth();

    const {
        isSuperUser,
        isCountryAdmin,
        isRegionAdmin,
        isLocalUnitGlobalValidatorByType,
        isLocalUnitRegionValidatorByType,
        isLocalUnitCountryValidatorByType,
        canEditLocalUnit,
    } = usePermissions();

    const { api_visibility_choices: visibilityOptions } = useGlobalEnums();
    const [updateReason, setUpdateReason] = useState<string>();
    const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);

    const [highlightChanges, setHighlightChanges] = useState(true);

    const [
        showValidateModal,
        {
            setTrue: setShowValidateModalTrue,
            setFalse: setShowValidateModalFalse,
        },
    ] = useBooleanState(false);

    // FIXME: this should come from props
    const { countryId, countryResponse } = useOutletContext<CountryOutletContext>();

    const {
        value,
        // NOTE: `visibility` is also a field of a local unit
        visibility: fieldVisibility,
        error: formError,
        setFieldValue,
        validate,
        setError,
        setValue,
    } = useForm(
        schema,
        {
            value: {
                visibility: VISIBILITY_PUBLIC,
                country: Number(countryId),
            },
        },
    );

    const {
        pending: addLocalUnitPending,
        trigger: addLocalUnit,
    } = useLazyRequest({
        url: '/api/v2/local-units/',
        method: 'POST',
        body: (fields: LocalUnitsCreateBody) => fields,
        onSuccess: () => {
            alert.show(
                strings.successMessage,
                { variant: 'success' },
            );

            onClose(true);
        },
        onFailure: (response) => {
            const {
                value: {
                    formErrors,
                    messageForNotification,
                },
                // debugMessage,
            } = response;

            setError(transformObjectError(
                formErrors,
                () => undefined,
            ));

            alert.show(
                strings.failedMessage,
                {
                    variant: 'danger',
                    description: messageForNotification,
                    // FIXME: debug message copy button cannot be clicked because of Modal
                    // debugMessage,
                },
            );
        },
    });

    const {
        pending: updateLocalUnitsPending,
        trigger: updateLocalUnit,
    } = useLazyRequest({
        method: 'PATCH',
        url: '/api/v2/local-units/{id}/',
        pathVariables: isDefined(localUnitId) ? { id: localUnitId } : undefined,
        body: (fields: LocalUnitsUpdateBody) => fields,
        onSuccess: () => {
            alert.show(
                strings.updateMessage,
                { variant: 'success' },
            );

            onClose(true);
        },
        onFailure: (response) => {
            const {
                value: {
                    formErrors,
                    messageForNotification,
                },
                // debugMessage,
            } = response;

            setError(transformObjectError(
                formErrors,
                () => undefined,
            ));

            alert.show(
                strings.updateFailedMessage,
                {
                    variant: 'danger',
                    description: messageForNotification,
                    // FIXME: debug message copy button cannot be clicked because of Modal
                    // debugMessage,
                },
            );

            // formFieldsContainerRef.current?.scrollIntoView({ block: 'start' });
            // setShowChangesModalFalse();
        },
    });

    const {
        response: localUnitDetailsResponse,
        pending: localUnitDetailsPending,
        error: localUnitDetailsError,
        retrigger: refetchLocalUnitDetails,
    } = useRequest({
        skip: isNotDefined(localUnitId),
        url: '/api/v2/local-units/{id}/',
        pathVariables: isDefined(localUnitId)
            ? ({ id: localUnitId })
            : undefined,
        onSuccess: (response) => {
            const responseWithClientId = injectClientIdToResponse(response);

            if (isDefined(responseWithClientId)) {
                setValue(responseWithClientId);
            }
        },
    });

    const {
        response: localUnitsOptions,
        pending: localUnitsOptionsPending,
    } = useRequest({
        url: '/api/v2/local-units-options/',
        onSuccess: (response) => {
            if (isNotDefined(localUnitId)) {
                // FIXME: add first non-managed type
                setFieldValue(response.type[0]?.code, 'type');
            }
        },
    });

    const localUnitTypeLabelMap = useMemo(() => (
        listToMap(
            localUnitsOptions?.type,
            ({ id }) => id,
            ({ name }) => name,
        )
    ), [localUnitsOptions?.type]);

    const shouldFetchChangeRequest = localUnitDetailsResponse?.status === UNVALIDATED
        || localUnitDetailsResponse?.status === PENDING_VALIDATION;

    const {
        response: localUnitPreviousResponse,
        pending: localUnitPreviousResponsePending,
    } = useRequest({
        skip: isNotDefined(localUnitId) || !shouldFetchChangeRequest,
        url: '/api/v2/local-units/{id}/latest-change-request/',
        pathVariables: isDefined(localUnitId) ? { id: localUnitId } : undefined,
    });

    const {
        response: externallyManagedLocalUnitsResponse,
        pending: externallyManagedResponsePending,
    } = useRequest({
        url: '/api/v2/externally-managed-local-unit/',
        query: {
            country__id: countryResponse?.id,
            limit: 9999,
        },
    });

    const loading = localUnitDetailsPending
        || localUnitPreviousResponsePending
        || localUnitsOptionsPending
        || externallyManagedResponsePending;

    const saving = updateLocalUnitsPending || addLocalUnitPending;

    const externallyManagedByLocalUnitType = useMemo(() => {
        if (isNotDefined(externallyManagedLocalUnitsResponse?.results)) {
            return undefined;
        }

        return listToMap(
            externallyManagedLocalUnitsResponse?.results,
            (res) => res.local_unit_type_details.id,
            (res) => res.enabled,
        );
    }, [externallyManagedLocalUnitsResponse]);

    const handleSubmitButtonClick = useCallback(
        () => {
            const result = validate();

            if (result.errored) {
                setError(result.error);
                setShowSubmitConfirmation(false);
                return;
            }

            if (isDefined(localUnitId)) {
                const finalValue = {
                    ...result.value,
                    update_reason_overview: updateReason,
                };
                updateLocalUnit(finalValue as LocalUnitsCreateBody);
            } else {
                addLocalUnit(result.value as LocalUnitsCreateBody);
            }
        },
        [
            validate,
            localUnitId,
            setError,
            updateLocalUnit,
            addLocalUnit,
            updateReason,
        ],
    );

    const handleCancelButtonClick = useCallback(() => {
        setShowSubmitConfirmation(false);
    }, []);

    const handleDoneButtonClick = useCallback(() => {
        const result = validate();

        if (result.errored) {
            setError(result.error);
            return;
        }

        setShowSubmitConfirmation(true);
    }, [setError, validate]);

    const handleLocalUnitValidate = useCallback(() => {
        refetchLocalUnitDetails();
        onClose(true);
    }, [refetchLocalUnitDetails, onClose]);

    const setHealthFieldValue = useFormObject<'health', HealthLocalUnitFormFields>(
        'health',
        setFieldValue,
        {},
    );

    const prevValue = useMemo(() => {
        const prevData = localUnitPreviousResponse
            ?.previous_data_details as unknown as LocalUnitResponse | undefined;

        return injectClientIdToResponse(prevData);
    }, [localUnitPreviousResponse?.previous_data_details]);

    const error = getErrorObject(formError);
    const healthFormError = getErrorObject(error?.health);
    const healthVisibility = getVisibilityObject(fieldVisibility.health);
    const formErrorMessage = getErrorString(formError);

    const isEditable = localUnitDetailsResponse?.status === VALIDATED;

    const isNewlyCreated = isNotDefined(localUnitDetailsResponse?.status)
        || localUnitDetailsResponse?.status === UNVALIDATED;
    const isExternallyManaged = localUnitDetailsResponse?.status === EXTERNALLY_MANAGED;
    const isExternallyManagedType = isDefined(value.type)
        ? !!(externallyManagedByLocalUnitType?.[value.type])
        : false;

    const hasValidatePermission = isAuthenticated
        && !isExternallyManaged
        && (isSuperUser
            || isLocalUnitGlobalValidatorByType(value.type)
            || isLocalUnitCountryValidatorByType(countryResponse?.id, value.type)
            || isLocalUnitRegionValidatorByType(countryResponse?.region, value.type)
        );
    const hasUpdatePermission = isCountryAdmin(countryResponse?.id)
        || isRegionAdmin(countryResponse?.region)
        || hasValidatePermission
        || canEditLocalUnit(countryResponse?.id);

    const changesAvailable = !isNewlyCreated
        && isDefined(localUnitId)
        && !isEditable
        && !isExternallyManaged;

    const readOnly = readOnlyFromProps
        || isExternallyManaged
        || isExternallyManagedType
        || !hasUpdatePermission;

    const withDiffView = changesAvailable && highlightChanges;

    const additionalError = useMemo(() => {
        if (readOnlyFromProps) {
            return undefined;
        }

        if (isExternallyManaged) {
            return strings.noPermissionFormUpdateExternallyManaged;
        }

        if (isExternallyManagedType) {
            return strings.noPermissionFormExternallyManaged;
        }

        if (!hasUpdatePermission) {
            if (isDefined(localUnitId)) {
                return strings.noLocalUnitEditPermission;
            }

            return strings.noLocalUnitAddPermission;
        }

        return undefined;
    }, [
        readOnlyFromProps,
        localUnitId,
        isExternallyManaged,
        isExternallyManagedType,
        hasUpdatePermission,
        strings.noPermissionFormUpdateExternallyManaged,
        strings.noLocalUnitAddPermission,
        strings.noLocalUnitEditPermission,
        strings.noPermissionFormExternallyManaged,
    ]);

    const submitButton = !readOnly && (
        <Button
            name={undefined}
            onClick={handleSubmitButtonClick}
            disabled={loading || saving || (isDefined(localUnitId) && isFalsyString(updateReason))}
        >
            {strings.submitButtonLabel}
        </Button>
    );

    const localUnitName = isDefined(value.type)
        ? localUnitTypeLabelMap?.[value.type] ?? '??'
        : '??';

    return (
        <Dialog
            heading={resolveToString(
                strings.localUnitsModalHeading,
                { localUnitType: localUnitName },
            )}
            onClose={onClose}
            withoutCloseOnEscape
            size="xl"
            actions={(
                <>
                    {isNotDefined(localUnitId) && submitButton}
                    {isDefined(localUnitId) && !readOnly && (
                        <Button
                            name={undefined}
                            onClick={handleDoneButtonClick}
                            disabled={loading || saving}
                        >
                            {strings.localUnitFormDoneButtonLabel}
                        </Button>
                    )}
                    {readOnlyFromProps && isEditable && hasUpdatePermission && (
                        <Button
                            name={false}
                            onClick={setReadOnly}
                        >
                            {strings.localUnitFormEditButtonLabel}
                        </Button>
                    )}
                    <LocalUnitValidateButton
                        status={localUnitDetailsResponse?.status}
                        onClick={setShowValidateModalTrue}
                        hasValidatePermission={hasValidatePermission}
                    />
                </>
            )}
            description={(changesAvailable || isDefined(localUnitDetailsResponse)) ? (
                <ListView layoutOptions={{ wrap: true }}>
                    {localUnitDetailsResponse && (
                        <>
                            <Text>
                                {resolveToComponent(
                                    strings.lastUpdateLabel,
                                    {
                                        modifiedAt: (
                                            <DateDisplay
                                                value={localUnitDetailsResponse.modified_at}
                                            />
                                        ),
                                        modifiedBy: getUserName(
                                            localUnitDetailsResponse.modified_by_details,
                                        ),
                                    },
                                )}
                            </Text>
                            <LocalUnitStatus
                                value={localUnitDetailsResponse.status}
                                valueDisplay={localUnitDetailsResponse.status_details}
                            />
                        </>
                    )}
                    {changesAvailable && (
                        <Switch
                            name="highlightChanges"
                            label={strings.highlightChangesLabel}
                            value={highlightChanges}
                            onChange={setHighlightChanges}
                        />
                    )}
                </ListView>
            ) : undefined}
            pending={loading || saving}
            errored={isDefined(localUnitId) && isDefined(localUnitDetailsError)}
            messages={{
                pending: saving ? strings.savingMessage : undefined,
                errored: localUnitDetailsError?.value.messageForNotification,
            }}
        >
            <ListView
                layout="block"
                spacing="2xl"
            >
                <ListView layoutOptions={{ wrap: true }}>
                    <SelectInput
                        required
                        label={strings.type}
                        name="type"
                        options={localUnitsOptions?.type}
                        value={value.type}
                        onChange={setFieldValue}
                        keySelector={numericIdSelector}
                        labelSelector={stringNameSelector}
                        error={error?.type}
                        withoutClearButton
                        disabled={isDefined(localUnitId)}
                    />
                    <SelectInput
                        name="visibility"
                        label={strings.visibility}
                        required
                        withoutClearButton
                        options={visibilityOptions}
                        value={value.visibility}
                        onChange={setFieldValue}
                        keySelector={visibilityKeySelector}
                        labelSelector={stringValueSelector}
                        readOnly={readOnly}
                        error={error?.type}
                    />
                </ListView>
                {isDefined(additionalError) && (
                    <Alert
                        name="permission-error"
                        status="negative"
                        heading={additionalError}
                        withoutCloseButton
                    />
                )}
                {isDefined(formErrorMessage) && (
                    <Alert
                        name="form-error"
                        status="negative"
                        heading={formErrorMessage}
                        withoutCloseButton
                    />
                )}
                <Section
                    heading={strings.addressAndContactTitle}
                    layout="grid"
                >
                    <ListView layout="block">
                        <DateInput
                            name="date_of_data"
                            label={strings.dateOfUpdate}
                            value={value.date_of_data}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={error?.date_of_data}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.date_of_data}
                            required
                        />
                        <TextInput
                            label={strings.subtype}
                            placeholder={strings.subtypeDescription}
                            name="subtype"
                            value={value.subtype}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={error?.subtype}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.subtype}
                        />
                        {fieldVisibility.level && (
                            <SelectInput
                                label={strings.coverage}
                                name="level"
                                options={localUnitsOptions?.level}
                                value={value.level}
                                onChange={setFieldValue}
                                keySelector={numericIdSelector}
                                labelSelector={stringNameSelector}
                                readOnly={readOnly}
                                error={error?.level}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.level}
                            />
                        )}
                        <TextInput
                            label={strings.localUnitNameEn}
                            name="english_branch_name"
                            value={value.english_branch_name}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={error?.english_branch_name}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.english_branch_name}
                        />
                        <TextInput
                            name="local_branch_name"
                            required
                            label={strings.localUnitNameLocal}
                            value={value.local_branch_name}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={error?.local_branch_name}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.local_branch_name}
                        />
                        {fieldVisibility.phone && hasUpdatePermission && (
                            <>
                                <TextInput
                                    label={strings.phone}
                                    name="phone"
                                    value={value.phone}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.phone}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.phone}
                                />
                                <TextInput
                                    label={strings.email}
                                    name="email"
                                    value={value.email}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.email}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.email}
                                />
                            </>
                        )}
                        {fieldVisibility.link && (
                            <TextInput
                                label={strings.website}
                                name="link"
                                value={value.link}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={error?.link}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.link}
                            />
                        )}
                        <TextInput
                            label={strings.postCode}
                            name="postcode"
                            value={value.postcode}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={error?.postcode}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.postcode}
                        />
                        {fieldVisibility.focal_person_en && hasUpdatePermission && (
                            <>
                                <TextInput
                                    name="focal_person_en"
                                    label={strings.focalPersonEn}
                                    value={value.focal_person_en}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.focal_person_en}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.focal_person_en}
                                />
                                <TextInput
                                    required
                                    label={strings.focalPointPosition}
                                    name="focal_point_position"
                                    value={value.health?.focal_point_position}
                                    onChange={setHealthFieldValue}
                                    readOnly={readOnly}
                                    error={healthFormError?.focal_point_position}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.health?.focal_point_position}
                                />
                                <TextInput
                                    label={strings.focalPointEmail}
                                    required
                                    name="focal_point_email"
                                    value={value.health?.focal_point_email}
                                    onChange={setHealthFieldValue}
                                    readOnly={readOnly}
                                    error={healthFormError?.focal_point_email}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.health?.focal_point_email}
                                />
                                <TextInput
                                    label={strings.focalPointPhoneNumber}
                                    name="focal_point_phone_number"
                                    value={value.health?.focal_point_phone_number}
                                    onChange={setHealthFieldValue}
                                    readOnly={readOnly}
                                    error={
                                        healthFormError?.focal_point_phone_number
                                    }
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.health?.focal_point_phone_number}
                                />
                            </>
                        )}
                        {fieldVisibility.focal_person_loc && (
                            <>
                                <TextInput
                                    required
                                    label={strings.focalPersonLocal}
                                    name="focal_person_loc"
                                    value={value.focal_person_loc}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.focal_person_loc}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.focal_person_loc}
                                />
                                <TextInput
                                    name="source_en"
                                    label={strings.sourceEn}
                                    value={value.source_en}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.source_en}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.source_en}
                                />
                                <TextInput
                                    name="source_loc"
                                    label={strings.sourceLocal}
                                    value={value.source_loc}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.source_loc}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.source_loc}
                                />
                            </>
                        )}
                        {fieldVisibility.health && (
                            <>
                                <SelectInput
                                    label={strings.affiliation}
                                    required
                                    name="affiliation"
                                    options={localUnitsOptions?.affiliation}
                                    value={value.health?.affiliation}
                                    onChange={setHealthFieldValue}
                                    keySelector={numericIdSelector}
                                    labelSelector={stringNameSelector}
                                    readOnly={readOnly}
                                    error={healthFormError?.affiliation}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.health?.affiliation}
                                />
                                {healthVisibility?.other_affiliation && (
                                    <TextInput
                                        label={strings.otherAffiliation}
                                        name="other_affiliation"
                                        value={value.health?.other_affiliation}
                                        onChange={setHealthFieldValue}
                                        readOnly={readOnly}
                                        error={healthFormError?.other_affiliation}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.health?.other_affiliation}
                                    />
                                )}
                                <SelectInput
                                    required
                                    label={strings.functionality}
                                    name="functionality"
                                    options={localUnitsOptions?.functionality}
                                    value={value.health?.functionality}
                                    onChange={setHealthFieldValue}
                                    keySelector={numericIdSelector}
                                    labelSelector={stringNameSelector}
                                    readOnly={readOnly}
                                    error={healthFormError?.functionality}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.health?.functionality}
                                />
                            </>

                        )}
                    </ListView>
                    <ListView layout="block">
                        <CountrySelectInput
                            required
                            label={strings.country}
                            name="country"
                            value={value.country}
                            onChange={setFieldValue}
                            readOnly
                            withDiffView={withDiffView}
                            prevValue={prevValue?.country}
                        />
                        <ListView spacing="sm">
                            <TextInput
                                name="address_en"
                                label={strings.addressEn}
                                value={value.address_en}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={error?.address_en}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.address_en}
                            />
                            <TextInput
                                name="address_loc"
                                label={strings.addressLocal}
                                value={value.address_loc}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={error?.address_loc}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.address_loc}
                            />
                        </ListView>
                        <ListView spacing="sm">
                            <TextInput
                                label={strings.localityEn}
                                name="city_en"
                                value={value.city_en}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={error?.city_en}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.city_en}
                            />
                            <TextInput
                                label={strings.localityLocal}
                                name="city_loc"
                                value={value.city_loc}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={error?.city_loc}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.city_loc}
                            />
                        </ListView>
                        {isDefined(getErrorString(error?.location_json)) && (
                            <Alert
                                name="location-error"
                                status="negative"
                                heading={getErrorString(error?.location_json)}
                                withoutCloseButton
                            />
                        )}
                        <BaseMapPointInput
                            country={Number(countryId)}
                            name="location_json"
                            value={value.location_json}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={getErrorObject(error?.location_json)}
                            required
                            prevValue={prevValue?.location_json}
                            withPrevValue={withDiffView}
                            withDiffView={withDiffView}
                        />
                    </ListView>
                </Section>
                {fieldVisibility.health && (
                    <HealthFields
                        value={value?.health}
                        visibility={healthVisibility}
                        prevValue={prevValue?.health}
                        error={healthFormError}
                        setFieldValue={setHealthFieldValue}
                        readOnly={readOnly}
                        localUnitOptions={localUnitsOptions}
                        withDiffView={withDiffView}
                    />
                )}
            </ListView>
            {showSubmitConfirmation && (
                <LocalUnitViewModal
                    onClose={handleCancelButtonClick}
                    footerActions={submitButton}
                    localUnitId={localUnitId}
                    locallyChangedValue={value}
                >
                    <TextArea
                        name="update_reason_overview"
                        required
                        label={strings.updateReasonOverviewLabel}
                        value={updateReason}
                        onChange={setUpdateReason}
                    />
                </LocalUnitViewModal>
            )}
            {showValidateModal && isDefined(localUnitId) && (
                <LocalUnitValidateModal
                    localUnitId={localUnitId}
                    localUnitName={localUnitName}
                    onClose={setShowValidateModalFalse}
                    onActionSuccess={handleLocalUnitValidate}
                />
            )}
        </Dialog>
    );
}

export default LocalUnitsFormModal;
