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
import { type PartialFinalReport } from '../schema';

import i18n from './i18n.json';

type Value = PartialFinalReport;

interface Props {
    value: Value;
    visibility: VisibilityMap<Value>;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    readOnly: boolean;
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

    const handleTotalOperationTimeframeChange = useCallback(
        (
            val: number | undefined,
            name: 'total_operation_timeframe',
        ) => {
            setFieldValue(val, name);
            const endDate = addNumMonthsToDate(
                value.operation_start_date,
                val,
            );
            if (isDefined(endDate)) {
                setFieldValue(encodeDate(endDate), 'operation_end_date');
            }
        },
        [setFieldValue, value],
    );

    const handleOperationStartDateChange = useCallback(
        (
            val: string | undefined,
            name: 'operation_start_date',
        ) => {
            setFieldValue(val, name);
            let endDate;
            if (value.type_of_dref === TYPE_IMMINENT) {
                endDate = ceilToEndOfMonth(
                    addNumDaysToDate(
                        val,
                        value.total_operation_timeframe_imminent,
                    ),
                );
            } else {
                endDate = addNumMonthsToDate(
                    val,
                    value.total_operation_timeframe,
                );
            }
            if (isDefined(endDate)) {
                setFieldValue(encodeDate(endDate), 'operation_end_date');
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
                <FieldGroup layoutOptions={{ numPreferredColumns: 2 }}>
                    <DateInput
                        name="operation_start_date"
                        label={strings.finalReportStartOfOperation}
                        value={value.operation_start_date}
                        onChange={handleOperationStartDateChange}
                        error={getErrorString(error?.operation_start_date)}
                    />
                    {visibility.total_operation_timeframe_imminent && (
                        <NumberInput
                            name="total_operation_timeframe_imminent"
                            label={strings.finalReportTotalOperatingTimeFrame}
                            value={value.total_operation_timeframe_imminent}
                            onChange={setFieldValue}
                            error={getErrorString(error?.total_operation_timeframe_imminent)}
                            readOnly
                        />
                    )}
                    {visibility.total_operation_timeframe && (
                        <NumberInput
                            name="total_operation_timeframe"
                            label={strings.finalReportTotalOperatingTimeFrame}
                            value={value.total_operation_timeframe}
                            onChange={handleTotalOperationTimeframeChange}
                            error={getErrorString(error?.total_operation_timeframe)}
                        />
                    )}
                    <DateInput
                        name="operation_end_date"
                        label={strings.finalReportEndOfOperation}
                        value={value.operation_end_date}
                        onChange={setFieldValue}
                        error={getErrorString(error?.operation_end_date)}
                        readOnly
                    />
                    <DateInput
                        name="date_of_publication"
                        label={strings.finalReportDateOfPublication}
                        value={value.date_of_publication}
                        onChange={setFieldValue}
                        error={getErrorString(error?.date_of_publication)}
                    />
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
                <ContactFieldGroup
                    heading={strings.drefFormNationalSocietyContact}
                    namePrefix="national_society_contact"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                <ContactFieldGroup
                    heading={strings.drefFormIfrcEmergency}
                    namePrefix="ifrc_emergency"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                <ContactFieldGroup
                    heading={strings.drefFormDrefRegionalPoint}
                    namePrefix="regional_focal_point"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
                <ContactFieldGroup
                    heading={strings.drefFormMediaContact}
                    namePrefix="media_contact"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={formError}
                />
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
