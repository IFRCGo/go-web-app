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
    addNumMonthsToDate,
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

import { type PartialOpsUpdate } from '../schema';

import i18n from './i18n.json';

type Value = PartialOpsUpdate;

interface Props {
    value: Value;
    visibility: VisibilityMap<Value>;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    readOnly: boolean;
    disabled?: boolean;
    operationTimeframeWarning: string | undefined;
}

function Submission(props: Props) {
    const {
        error: formError,
        setFieldValue,
        value,
        visibility,
        readOnly,
        disabled,
        operationTimeframeWarning,
    } = props;

    const strings = useTranslation(i18n);

    const error = getErrorObject(formError);

    const handleTotalOperationTimeframeChange = useCallback(
        (
            val: number | undefined,
            name: 'total_operation_timeframe',
        ) => {
            setFieldValue(val, name);
            const endDate = addNumMonthsToDate(
                value.new_operational_start_date,
                val,
            );
            if (isDefined(endDate)) {
                setFieldValue(encodeDate(endDate), 'new_operational_end_date');
            }
        },
        [setFieldValue, value],
    );

    const handleNewOperationalStartDate = useCallback(
        (
            val: string | undefined,
            name: 'new_operational_start_date',
        ) => {
            setFieldValue(val, name);
            const endDate = addNumMonthsToDate(
                val,
                value.total_operation_timeframe,
            );
            if (isDefined(endDate)) {
                setFieldValue(encodeDate(endDate), 'new_operational_end_date');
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
                    {visibility.new_operational_start_date && (
                        <DateInput
                            name="new_operational_start_date"
                            label={strings.drefOperationalUpdateTimeFrameDateOfEvent}
                            value={value.new_operational_start_date}
                            onChange={handleNewOperationalStartDate}
                            error={getErrorString(error?.new_operational_start_date)}
                            readOnly
                        />
                    )}
                    {visibility.ns_request_date && (
                        <DateInput
                            name="ns_request_date"
                            label={strings.drefOperationalUpdateTimeFrameNationalSocietyLoanRequest}
                            value={value.ns_request_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.ns_request_date)}
                        />
                    )}
                    <NumberInput
                        name="total_operation_timeframe"
                        label={strings.drefOperationalUpdateTimeFrameTotalOperatingTimeFrame}
                        value={value.total_operation_timeframe}
                        onChange={handleTotalOperationTimeframeChange}
                        warning={operationTimeframeWarning}
                        error={getErrorString(error?.total_operation_timeframe)}
                    />
                    {visibility.new_operational_end_date && (
                        <DateInput
                            name="new_operational_end_date"
                            label={strings.drefOperationalUpdateTimeFrameExtensionRequestedIfYes}
                            value={value.new_operational_end_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.new_operational_end_date)}
                            readOnly
                        />
                    )}
                    {visibility.date_of_approval && (
                        <DateInput
                            name="date_of_approval"
                            label={strings.drefOperationalDateOfApprovalOfLoan}
                            value={value.date_of_approval}
                            onChange={setFieldValue}
                            error={getErrorString(error?.date_of_approval)}
                        />
                    )}
                    {visibility.reporting_start_date && (
                        <DateInput
                            name="reporting_start_date"
                            label={strings.drefOperationalUpdateTimeFrameReportingTimeFrameStart}
                            value={value.reporting_start_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.reporting_start_date)}
                        />
                    )}
                    {visibility.reporting_end_date && (
                        <DateInput
                            name="reporting_end_date"
                            label={strings.drefOperationalUpdateTimeFrameReportingTimeFrameEnd}
                            value={value.reporting_end_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.reporting_end_date)}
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
                        heading={strings.drefFormIfrcEmergency}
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
