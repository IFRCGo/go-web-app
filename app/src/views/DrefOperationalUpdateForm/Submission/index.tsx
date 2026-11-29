import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    Description,
    FieldGroup,
    FormSection,
    ListView,
    NumberInput,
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
} from '@togglecorp/toggle-form';

import ContactFieldGroup from '#components/next/domain/ContactFieldGroup';
import GlideCodesInput from '#components/next/domain/GlideCodesInput';
import TabPage from '#components/TabPage';

import { TYPE_LOAN } from '../common';
import { type PartialOpsUpdate } from '../schema';

import i18n from './i18n.json';

type Value = PartialOpsUpdate;

interface Props {
    value: Value;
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
        readOnly,
        disabled,
        operationTimeframeWarning,
    } = props;

    const strings = useTranslation(i18n);

    const error = getErrorObject(formError);

    const isLoan = value.type_of_dref === TYPE_LOAN;

    const handleTotalOperationTimeframeChange = (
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
    };

    const handleNewOperationalStartDate = (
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
    };

    return (
        <TabPage>
            <FormSection
                heading={strings.drefFormOperationalTimeframes}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup layoutOptions={{ numPreferredColumns: 3 }}>
                    {!isLoan && (
                        <DateInput
                            name="new_operational_start_date"
                            label={strings.drefOperationalUpdateTimeFrameDateOfEvent}
                            value={value.new_operational_start_date}
                            onChange={handleNewOperationalStartDate}
                            error={getErrorString(error?.new_operational_start_date)}
                            readOnly
                        />
                    )}
                    {isLoan && (
                        <DateInput
                            name="ns_request_date"
                            label={strings.drefOperationalUpdateTimeFrameNationalSocietyLoanRequest}
                            value={value.ns_request_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.ns_request_date)}
                        />
                    )}
                    <ListView layout="block" spacing="xs">
                        <NumberInput
                            name="total_operation_timeframe"
                            label={strings.drefOperationalUpdateTimeFrameTotalOperatingTimeFrame}
                            value={value.total_operation_timeframe}
                            onChange={handleTotalOperationTimeframeChange}
                            error={getErrorString(error?.total_operation_timeframe)}
                        />
                        {isDefined(operationTimeframeWarning) && (
                            <Description status="warning">
                                {operationTimeframeWarning}
                            </Description>
                        )}
                    </ListView>
                    {!isLoan && (
                        <DateInput
                            name="new_operational_end_date"
                            label={strings.drefOperationalUpdateTimeFrameExtensionRequestedIfYes}
                            value={value.new_operational_end_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.new_operational_end_date)}
                            readOnly
                        />
                    )}
                    {isLoan && (
                        <DateInput
                            name="date_of_approval"
                            label={strings.drefOperationalDateOfApprovalOfLoan}
                            value={value.date_of_approval}
                            onChange={setFieldValue}
                            error={getErrorString(error?.date_of_approval)}
                        />
                    )}
                    {!isLoan && (
                        <DateInput
                            name="reporting_start_date"
                            label={strings.drefOperationalUpdateTimeFrameReportingTimeFrameStart}
                            value={value.reporting_start_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.reporting_start_date)}
                        />
                    )}
                    {!isLoan && (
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
                disabled={disabled}
                readOnly={readOnly}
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
                {!isLoan && (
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
                {!isLoan && (
                    <ContactFieldGroup
                        heading={strings.drefFormNationalSocietyContact}
                        namePrefix="national_society_contact"
                        value={value}
                        setFieldValue={setFieldValue}
                        error={formError}
                    />
                )}
                {!isLoan && (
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
                {!isLoan && (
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
