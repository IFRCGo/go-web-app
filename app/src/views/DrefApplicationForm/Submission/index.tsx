import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    FieldGroup,
    FormSection,
    NumberInput,
    TabPage,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    addNumDaysToDate,
    addNumMonthsToDate,
    ceilToEndOfMonth,
    encodeDate,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    type VisibilityMap,
} from '@togglecorp/toggle-form';

import ContactFieldGroup from '#components/next/domain/ContactFieldGroup';
import GlideCodesInput from '#components/next/domain/GlideCodesInput';

import { TYPE_IMMINENT } from '../common';
import { type PartialDref } from '../schema';

import i18n from './i18n.json';

type Value = PartialDref;

interface Props {
    value: Value;
    visibility: VisibilityMap<Value>;
    readOnly: boolean;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    disabled?: boolean;
}

function Submission(props: Props) {
    const {
        error: formError,
        setFieldValue,
        value,
        visibility,
        readOnly,
        disabled,
    } = props;

    const strings = useTranslation(i18n);

    const error = getErrorObject(formError);

    const isImminent = value?.type_of_dref === TYPE_IMMINENT;

    const handleOperationTimeframeChange = useCallback(
        (
            val: number | undefined,
            name: 'operation_timeframe',
        ) => {
            setFieldValue(val, name);
            const endDate = addNumMonthsToDate(
                value.date_of_approval,
                val,
            );
            if (isDefined(endDate)) {
                setFieldValue(encodeDate(endDate), 'end_date');
            }
        },
        [setFieldValue, value],
    );

    const handleImminentOperationTimeframeChange = useCallback(
        (
            val: number | undefined,
            name: 'operation_timeframe_imminent',
        ) => {
            setFieldValue(val, name);
            const endDate = ceilToEndOfMonth(
                addNumDaysToDate(
                    value.date_of_approval,
                    val,
                ),
            );
            if (isDefined(endDate)) {
                setFieldValue(encodeDate(endDate), 'end_date');
            }
        },
        [setFieldValue, value],
    );

    const handleDateOfApproval = useCallback(
        (val: string | undefined, name: 'date_of_approval') => {
            setFieldValue(val, name);
            if (value.type_of_dref === TYPE_IMMINENT) {
                const endDate = ceilToEndOfMonth(
                    addNumDaysToDate(
                        val,
                        value.operation_timeframe_imminent,
                    ),
                );

                if (isDefined(endDate)) {
                    setFieldValue(encodeDate(endDate), 'end_date');
                }
            } else {
                const endDate = addNumMonthsToDate(
                    val,
                    value.operation_timeframe,
                );
                if (isDefined(endDate)) {
                    setFieldValue(encodeDate(endDate), 'end_date');
                }
            }
        },
        [setFieldValue, value],
    );

    return (
        <TabPage
            disabled={disabled}
            readOnly={readOnly}
        >
            <FormSection
                heading={strings.drefFormOperationalTimeframes}
            >
                <FieldGroup layoutOptions={{ numPreferredColumns: 3 }}>
                    <DateInput
                        name="ns_request_date"
                        label={strings.drefFormNsRequestDate}
                        value={value.ns_request_date}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ns_request_date)}
                    />
                    <DateInput
                        name="submission_to_geneva"
                        label={strings.drefFormDateSubmissionToGeneva}
                        hint={strings.drefFormAddedByRegionalOffice}
                        value={value.submission_to_geneva}
                        onChange={setFieldValue}
                        error={getErrorString(error?.submission_to_geneva)}
                    />
                    <DateInput
                        name="date_of_approval"
                        label={strings.drefFormDateOfApproval}
                        hint={strings.drefFormAddedByRegionalOffice}
                        value={value.date_of_approval}
                        onChange={handleDateOfApproval}
                        error={getErrorString(error?.date_of_approval)}
                    />
                    {visibility.operation_timeframe && (
                        <NumberInput
                            name="operation_timeframe"
                            label={strings.drefFormOperationTimeframeSubmission}
                            placeholder={strings.drefFormOperationTimeframeSubmissionDescription}
                            value={value.operation_timeframe}
                            onChange={handleOperationTimeframeChange}
                            error={getErrorString(error?.operation_timeframe)}
                        />
                    )}
                    {visibility.operation_timeframe_imminent && (
                        <NumberInput
                            name="operation_timeframe_imminent"
                            label={strings.drefFormOperationTimeframeSubmissionForImminent}
                            placeholder={strings.drefFormOperationTimeframeSubmissionDescription}
                            value={value.operation_timeframe_imminent}
                            onChange={handleImminentOperationTimeframeChange}
                            error={getErrorString(error?.operation_timeframe_imminent)}
                            readOnly
                        />
                    )}
                    {visibility.end_date && (
                        <DateInput
                            name="end_date"
                            label={strings.drefFormSubmissionEndDate}
                            hint={strings.drefFormSubmissionEndDateDescription}
                            value={value.end_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.end_date)}
                            readOnly
                        />
                    )}
                    {visibility.publishing_date && (
                        <DateInput
                            name="publishing_date"
                            label={strings.drefFormPublishingDate}
                            hint={strings.drefFormAddedByRegionalOffice}
                            value={value.publishing_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.publishing_date)}
                        />
                    )}
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.drefFormTrackingData}
            >
                <FieldGroup
                    heading={strings.drefFormAppealCode}
                    description={strings.drefFormAppealCodeDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="appeal_code"
                        ariaLabel={strings.drefFormAppealCode}
                        value={value.appeal_code}
                        onChange={setFieldValue}
                        error={getErrorString(error?.appeal_code)}
                    />
                </FieldGroup>
                {visibility.glide_codes && (
                    <FieldGroup
                        heading={strings.drefFormGlideNum}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <GlideCodesInput
                            name="glide_codes"
                            value={value.glide_codes}
                            onChange={setFieldValue}
                            error={error?.glide_codes}
                        />
                    </FieldGroup>
                )}
                <ContactFieldGroup
                    heading={strings.drefFormAppealManager}
                    description={strings.drefFormAppealManagerDescription}
                    namePrefix="ifrc_appeal_manager"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                <ContactFieldGroup
                    heading={strings.drefFormProjectManager}
                    description={strings.drefFormProjectManagerDescription}
                    namePrefix="ifrc_project_manager"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                {visibility.national_society_contact_name && (
                    <ContactFieldGroup
                        heading={strings.drefFormNationalSocietyContact}
                        namePrefix="national_society_contact"
                        value={value}
                        setFieldValue={setFieldValue}
                        error={formError}
                    />
                )}
                {visibility.ifrc_emergency_name && (
                    <ContactFieldGroup
                        heading={isImminent
                            ? strings.drefFormIfrcOperation
                            : strings.drefFormIfrcEmergency}
                        namePrefix="ifrc_emergency"
                        value={value}
                        setFieldValue={setFieldValue}
                        error={formError}
                    />
                )}
                <ContactFieldGroup
                    heading={strings.drefFormDrefRegionalPoint}
                    namePrefix="regional_focal_point"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                {visibility.media_contact_name && (
                    <ContactFieldGroup
                        heading={strings.drefFormMediaContact}
                        namePrefix="media_contact"
                        value={value}
                        setFieldValue={setFieldValue}
                        error={formError}
                    />
                )}
                <ContactFieldGroup
                    heading={strings.drefFormNationalSocietyIntegrityTitle}
                    namePrefix="national_society_integrity_contact"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                <FieldGroup
                    heading={strings.drefFormNationalSocietyHotlineNumberTitle}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="national_society_hotline_phone_number"
                        type="tel"
                        label={strings.drefFormNationalSocietyHotlineNumberLabel}
                        value={value.national_society_hotline_phone_number}
                        onChange={setFieldValue}
                        error={getErrorString(error?.national_society_hotline_phone_number)}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default Submission;
