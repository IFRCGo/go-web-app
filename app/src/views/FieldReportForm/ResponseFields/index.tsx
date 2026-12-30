import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    FormSection,
    NumberInput,
    RadioInput,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    hasSomeDefinedValue,
    resolveToString,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    type VisibilityMap,
} from '@togglecorp/toggle-form';

import { type GlobalEnums } from '#contexts/domain';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useUserMe from '#hooks/domain/useUserMe';
import {
    type ContactType,
    ORGANIZATION_TYPE_OTHER,
    REQUEST_CHOICES_NO,
    VISIBILITY_IFRC_NS,
    VISIBILITY_IFRC_SECRETARIAT,
    VISIBILITY_PUBLIC,
    VISIBILITY_RCRC_MOVEMENT,
} from '#utils/constants';
import { useFormArrayWithEmptyCheck } from '#utils/form';

import { type PartialFormValue } from '../common';
import ContactInput, { type ContactValue } from './ContactInput';

import i18n from './i18n.json';

type RequestOption = NonNullable<GlobalEnums['api_request_choices']>[number];
type VisibilityOption = NonNullable<GlobalEnums['api_visibility_choices']>[number];

function requestKeySelector(option: RequestOption) {
    return option.key;
}
function visibilityKeySelector(option: VisibilityOption) {
    return option.key;
}

interface ContactOption {
    key: ContactType;
    title: string;
    description: string;
}

interface Props {
    error: Error<PartialFormValue> | undefined;
    onValueChange: (...entries: EntriesAsList<PartialFormValue>) => void;
    value: PartialFormValue;
    visibility: VisibilityMap<PartialFormValue>;
    isReviewCountry?: boolean;
}

function ResponseFields(props: Props) {
    const {
        error: formError,
        onValueChange,
        value,
        isReviewCountry,
        visibility,
    } = props;

    const userMe = useUserMe();
    const userOrgType = userMe?.profile.org_type;

    const {
        api_request_choices,
        api_visibility_choices,
    } = useGlobalEnums();

    const strings = useTranslation(i18n);

    const error = getErrorObject(formError);

    const {
        setValue: setContactValue,
    } = useFormArrayWithEmptyCheck<'contacts', ContactValue>(
        'contacts',
        onValueChange,
        (newValue) => {
            const {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                id,
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                ctype,
                ...other
            } = newValue;

            return !hasSomeDefinedValue(other);
        },
    );

    const requestOptions = useMemo(
        () => api_request_choices?.filter((item) => (
            item.key !== REQUEST_CHOICES_NO
        )),
        [api_request_choices],
    );

    const visibilityDescriptionMapping = {
        [VISIBILITY_PUBLIC]: strings.fieldReportConstantVisibilityPublicTooltipTitle,
        [VISIBILITY_RCRC_MOVEMENT]: strings.fieldReportConstantVisibilityRCRCMovementTooltipTitle,
        // eslint-disable-next-line max-len
        [VISIBILITY_IFRC_SECRETARIAT]: strings.fieldReportConstantVisibilityIFRCSecretariatTooltipTitle,
        [VISIBILITY_IFRC_NS]: strings.fieldReportConstantVisibilityIFRCandNSTooltipTitle,
    };

    const getVisibilityOptions = () => {
        if (isReviewCountry) {
            return api_visibility_choices?.filter(
                (item) => item.key === VISIBILITY_IFRC_NS,
            );
        }

        if (userOrgType === ORGANIZATION_TYPE_OTHER) {
            return api_visibility_choices?.filter(
                (item) => (
                    item.key === VISIBILITY_PUBLIC
                    || item.key === VISIBILITY_RCRC_MOVEMENT
                ),
            );
        }
        if (userOrgType === 'NTLS') {
            return api_visibility_choices?.filter(
                (item) => (
                    item.key === VISIBILITY_PUBLIC
                    || item.key === VISIBILITY_RCRC_MOVEMENT
                    || item.key === VISIBILITY_IFRC_NS
                ),
            );
        }
        return api_visibility_choices;
    };
    const visibilityOptions = getVisibilityOptions();

    const contacts: ContactOption[] = [
        {
            key: 'Originator',
            title: strings.fieldsStep4ContactRowsOriginatorLabel,
            description: strings.fieldsStep4ContactRowsOriginatorEVTEPIEWDesc,
        },
        {
            key: 'NationalSociety',
            title: strings.fieldsStep4ContactRowsNSContactLabel,
            description: strings.fieldsStep4ContactRowsNSContactEVTEPIDesc,
        },
        {
            key: 'Federation',
            title: strings.fieldsStep4ContactRowsFederationContactLabel,
            description: strings.fieldsStep4ContactRowsFederationContactEVTEPIDesc,
        },
        {
            key: 'Media',
            title: strings.fieldsStep4ContactRowsMediaContactLabel,
            description: strings.fieldsStep4ContactRowsMediaContactEVTEPIEWDesc,
        },
    ];

    const contactsIndexMapping = listToMap(
        value.contacts,
        (item) => item.ctype,
        (_, __, index) => index,
    );

    // NOTE: a planned response needs both its choice and its amount once either is set
    const drefRequired = isDefined(value.dref) || isDefined(value.dref_amount);
    const appealRequired = isDefined(value.appeal) || isDefined(value.appeal_amount);
    const factRequired = isDefined(value.fact) || isDefined(value.num_fact);
    const eruRequired = isDefined(value.emergency_response_unit)
        || isDefined(value.num_emergency_response_unit);
    const forecastBasedActionRequired = isDefined(value.forecast_based_action)
        || isDefined(value.forecast_based_action_amount);

    const contactsListError = getErrorString(error?.contacts);
    const contactsError = getErrorObject(error?.contacts);

    return (
        <TabPage>
            {visibility.dref && (
                <FormSection
                    heading={strings.fieldReportFormResponseTitle}
                    description={strings.fieldReportFormResponseLabel}
                >
                    <FieldGroup
                        heading={strings.fieldsStep4PlannedResponseRowsDREFEVTEPILabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                        required={drefRequired}
                    >
                        <RadioInput
                            name="dref"
                            ariaLabel={strings.fieldsStep4PlannedResponseRowsDREFEVTEPILabel}
                            options={requestOptions}
                            keySelector={requestKeySelector}
                            labelSelector={stringValueSelector}
                            value={value.dref}
                            onChange={onValueChange}
                            error={getErrorString(error?.dref)}
                            withDeselect
                        />
                        <NumberInput
                            label={strings.fieldsStep4PlannedResponseRowsDREFValueFieldLabel}
                            name="dref_amount"
                            value={value.dref_amount}
                            onChange={onValueChange}
                            error={getErrorString(error?.dref_amount)}
                            required={drefRequired}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep4PlannedResponseRowsEmergencyAppealEVTEPIEWLabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                        required={appealRequired}
                    >
                        <RadioInput
                            name="appeal"
                            ariaLabel={strings
                                .fieldsStep4PlannedResponseRowsEmergencyAppealEVTEPIEWLabel}
                            options={requestOptions}
                            keySelector={requestKeySelector}
                            labelSelector={stringValueSelector}
                            value={value.appeal}
                            onChange={onValueChange}
                            error={getErrorString(error?.appeal)}
                            withDeselect
                        />
                        <NumberInput
                            label={strings
                                .fieldsStep4PlannedResponseRowsEmergencyAppealValueFieldLabel}
                            name="appeal_amount"
                            value={value.appeal_amount}
                            onChange={onValueChange}
                            error={getErrorString(error?.appeal_amount)}
                            required={appealRequired}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep4PlannedResponseRowsFactEVTEPIEWLabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                        required={factRequired}
                    >
                        <RadioInput
                            name="fact"
                            ariaLabel={strings.fieldsStep4PlannedResponseRowsFactEVTEPIEWLabel}
                            options={requestOptions}
                            keySelector={requestKeySelector}
                            labelSelector={stringValueSelector}
                            value={value.fact}
                            onChange={onValueChange}
                            error={getErrorString(error?.fact)}
                            withDeselect
                        />
                        <NumberInput
                            label={strings.fieldsStep4PlannedResponseRowsFactValueFieldLabel}
                            name="num_fact"
                            value={value.num_fact}
                            onChange={onValueChange}
                            error={getErrorString(error?.num_fact)}
                            required={factRequired}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep4PlannedResponseRowsERUEVTEPIEWLabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                        required={eruRequired}
                    >
                        <RadioInput
                            name="emergency_response_unit"
                            ariaLabel={strings.fieldsStep4PlannedResponseRowsERUEVTEPIEWLabel}
                            options={requestOptions}
                            keySelector={requestKeySelector}
                            labelSelector={stringValueSelector}
                            value={value.emergency_response_unit}
                            onChange={onValueChange}
                            error={getErrorString(error?.emergency_response_unit)}
                            withDeselect
                        />
                        <NumberInput
                            label={strings.fieldsStep4PlannedResponseRowsERUValueFieldLabel}
                            name="num_emergency_response_unit"
                            value={value.num_emergency_response_unit}
                            onChange={onValueChange}
                            error={getErrorString(error?.num_emergency_response_unit)}
                            required={eruRequired}
                        />
                    </FieldGroup>
                    {visibility.forecast_based_action && (
                        <FieldGroup
                            heading={strings
                                .fieldsStep4PlannedResponseRowsForecastBasedActionEWLabel}
                            layoutOptions={{ numPreferredColumns: 2 }}
                            required={forecastBasedActionRequired}
                        >
                            <RadioInput
                                name="forecast_based_action"
                                ariaLabel={strings
                                    .fieldsStep4PlannedResponseRowsForecastBasedActionEWLabel}
                                options={requestOptions}
                                keySelector={requestKeySelector}
                                labelSelector={stringValueSelector}
                                value={value.forecast_based_action}
                                onChange={onValueChange}
                                error={getErrorString(error?.forecast_based_action)}
                                withDeselect
                            />
                            <NumberInput
                                label={strings
                                    // eslint-disable-next-line max-len
                                    .fieldsStep4PlannedResponseRowsForecastBasedActionValueFieldLabel}
                                name="forecast_based_action_amount"
                                value={value.forecast_based_action_amount}
                                onChange={onValueChange}
                                error={getErrorString(error?.forecast_based_action_amount)}
                                required={forecastBasedActionRequired}
                            />
                        </FieldGroup>
                    )}
                </FormSection>
            )}
            <FormSection heading={strings.fieldReportFormContactsTitle}>
                {isDefined(contactsListError) && (
                    <FieldGroup error={contactsListError} />
                )}
                {contacts.map((contact) => {
                    const index = contactsIndexMapping?.[contact.key];
                    return (
                        <ContactInput
                            key={contact.key}
                            heading={contact.title}
                            description={contact.description}
                            name={index}
                            contactType={contact.key}
                            value={isDefined(index) ? value?.contacts?.[index] : undefined}
                            error={contactsError?.[contact.key]}
                            onChange={setContactValue}
                        />
                    );
                })}
                <FieldGroup
                    heading={strings.fieldReportFormVisibilityLabel}
                    description={(
                        visibilityOptions?.map((option) => (
                            <p key={option.key}>
                                {resolveToString(
                                    strings.fieldReportFormVisibility,
                                    {
                                        visibilityValue: option.value,
                                        visibility: visibilityDescriptionMapping[option.key],
                                    },
                                )}
                            </p>
                        ))
                    )}
                    required
                >
                    <RadioInput
                        name="visibility"
                        ariaLabel={strings.fieldReportFormVisibilityLabel}
                        options={visibilityOptions}
                        keySelector={visibilityKeySelector}
                        labelSelector={stringValueSelector}
                        value={value.visibility}
                        onChange={onValueChange}
                        error={getErrorString(error?.visibility)}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default ResponseFields;
