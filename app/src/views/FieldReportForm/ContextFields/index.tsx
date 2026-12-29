import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    DataDisplay,
    DateInput,
    FieldGroup,
    FormSection,
    RadioInput,
    TabPage,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import DistrictSearchSelectInput, { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import EventSearchSelectInput, { type EventItem } from '#components/next/domain/EventSearchSelectInput';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import {
    DISASTER_TYPE_EPIDEMIC,
    FIELD_REPORT_STATUS_EARLY_WARNING,
    FIELD_REPORT_STATUS_EVENT,
    type FieldReportStatusEnum,
    type ReportType,
} from '#utils/constants';

import { type PartialFormValue } from '../common';
import TitlePreview from './TitlePreview';

import i18n from './i18n.json';

interface StatusOption {
    key: FieldReportStatusEnum;
    value: string;
}

function statusKeySelector(option: StatusOption) {
    return option.key;
}
function statusLabelSelector(option: StatusOption) {
    return option.value;
}

function isNotEpidemic(option: { id: number }) {
    return option.id !== DISASTER_TYPE_EPIDEMIC;
}

type MapByReportType<VALUE = string> = {
    [key in ReportType]: VALUE;
};

interface Props {
    error: Error<PartialFormValue> | undefined;
    onValueChange: (...entries: EntriesAsList<PartialFormValue>) => void;
    value: PartialFormValue;
    reportType: ReportType;
    districtOptions: DistrictItem[] | null | undefined;
    eventOptions: EventItem[] | null | undefined;
    setDistrictOptions: React.Dispatch<React.SetStateAction<DistrictItem[] | null | undefined>>;
    setEventOptions: React.Dispatch<React.SetStateAction<EventItem[] | null | undefined>>;
    disabled?: boolean;
}

function ContextFields(props: Props) {
    const {
        districtOptions,
        error: formError,
        onValueChange,
        value,
        reportType,
        eventOptions,
        setDistrictOptions,
        setEventOptions,
        disabled,
    } = props;

    const strings = useTranslation(i18n);
    const { fieldReportId } = useParams<{ fieldReportId: string }>();

    const {
        api_field_report_status,
    } = useGlobalEnums();

    const statusOptions = api_field_report_status?.filter((item) => (
        item.key === FIELD_REPORT_STATUS_EARLY_WARNING || item.key === FIELD_REPORT_STATUS_EVENT
    )) ?? [];

    const statusDescriptionSelector = useCallback(
        ({ key }: StatusOption) => {
            if (key === FIELD_REPORT_STATUS_EARLY_WARNING) {
                return strings.statusEarlyWarningDescription;
            }
            if (key === FIELD_REPORT_STATUS_EVENT) {
                return strings.statusEventDescription;
            }
            return '';
        },
        [strings],
    );

    const startDateDescriptionMap: MapByReportType = {
        EW: strings.startDateDescriptionEW,
        COVID: strings.startDateDescriptionEPI,
        EPI: strings.startDateDescriptionEPI,
        EVT: strings.startDateDescriptionEVT,
    };

    const startDateTitleMap: MapByReportType = {
        EW: strings.startDateLabelEW,
        COVID: strings.startDateLabelEPI,
        EPI: strings.startDateLabelEPI,
        EVT: strings.startDateLabelStartDate,
    };

    const countryTitleMap: MapByReportType = {
        EW: strings.countryLabelEW,
        COVID: strings.countryLabelAffected,
        EPI: strings.countryLabelAffected,
        EVT: strings.countryLabelAffected,
    };

    const countryDescriptionMap: MapByReportType<string | undefined> = {
        EW: strings.countryDescriptionEW,
        COVID: undefined,
        EPI: undefined,
        EVT: undefined,
    };

    const startDateSectionDescription = startDateDescriptionMap[reportType];
    const startDateSectionTitle = startDateTitleMap[reportType];
    const countrySectionTitle = countryTitleMap[reportType];
    const countrySectionDescription = countryDescriptionMap[reportType];

    const error = getErrorObject(formError);

    const handleCountryChange = useCallback(
        (val: number | undefined, name: 'country') => {
            onValueChange(val, name);
            onValueChange(undefined, 'districts');
            onValueChange(undefined, 'visibility');
        },
        [onValueChange],
    );

    const handleStatusChange = useCallback(
        (val: FieldReportStatusEnum, name: 'status') => {
            onValueChange(val, name);
            if (val === FIELD_REPORT_STATUS_EARLY_WARNING) {
                onValueChange(false, 'is_covid_report');
                if (value.dtype === DISASTER_TYPE_EPIDEMIC) {
                    onValueChange(undefined, 'dtype');
                }
            }
        },
        [onValueChange, value],
    );

    const summaryVisible = !value.is_covid_report;

    return (
        <TabPage>
            <FormSection heading={strings.fieldReportFormContextTitle}>
                <FieldGroup
                    heading={strings.statusSectionTitle}
                    required
                >
                    <RadioInput
                        name="status"
                        ariaLabel={strings.statusSectionTitle}
                        options={statusOptions}
                        keySelector={statusKeySelector}
                        labelSelector={statusLabelSelector}
                        descriptionSelector={statusDescriptionSelector}
                        value={value.status}
                        error={getErrorString(error?.status)}
                        onChange={handleStatusChange}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldReportFormSearchTitle}
                    description={strings.fieldReportFormSearchDescription}
                >
                    <EventSearchSelectInput
                        label={strings.emergencySelectLabel}
                        placeholder={strings.emergencySelectPlaceholder}
                        name="event"
                        value={value.event}
                        onChange={onValueChange}
                        error={getErrorString(error?.event)}
                        options={eventOptions}
                        onOptionsChange={setEventOptions}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={countrySectionTitle}
                    description={countrySectionDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <CountrySelectInput
                        label={strings.countryInputLabel}
                        name="country"
                        value={value.country}
                        onChange={handleCountryChange}
                        error={getErrorString(error?.country)}
                        required
                    />
                    <DistrictSearchSelectInput
                        label={strings.districtInputLabel}
                        name="districts"
                        multiple
                        withSelectAllButton
                        countryId={value.country}
                        options={districtOptions}
                        onOptionsChange={setDistrictOptions}
                        value={value.districts}
                        onChange={onValueChange}
                        error={getErrorString(error?.districts)}
                        disabled={disabled || isNotDefined(value.country)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.disasterTypeLabel}
                    description={strings.disasterTypeDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <DisasterTypeSelectInput
                        name="dtype"
                        ariaLabel={strings.disasterTypeLabel}
                        optionsFilter={(
                            value.status === FIELD_REPORT_STATUS_EARLY_WARNING
                                ? isNotEpidemic
                                : undefined
                        )}
                        value={value.dtype}
                        onChange={onValueChange}
                        error={getErrorString(error?.dtype)}
                        disabled={disabled || value.is_covid_report}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={startDateSectionTitle}
                    description={startDateSectionDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <DateInput
                        name="start_date"
                        ariaLabel={startDateSectionTitle}
                        value={value.start_date}
                        onChange={onValueChange}
                        error={getErrorString(error?.start_date)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.summaryLabel}
                    description={strings.summaryDescription}
                    required
                >
                    {summaryVisible && (
                        <>
                            <TextInput
                                label={strings.titleSecondaryLabel}
                                placeholder={strings.titleInputPlaceholder}
                                name="title"
                                value={value.title}
                                maxLength={256}
                                onChange={onValueChange}
                                error={getErrorString(error?.title)}
                                required
                            />
                            {isDefined(value.country)
                                && isDefined(value.dtype)
                                && isDefined(value.title)
                                && isTruthyString(value.title.trim())
                                ? (
                                    <TitlePreview
                                        country={value.country}
                                        disasterType={value.dtype}
                                        event={value.event}
                                        isCovidReport={value.is_covid_report}
                                        startDate={value.start_date}
                                        title={value.title}
                                        id={value.id}
                                    />
                                ) : (
                                    <DataDisplay
                                        label={isDefined(fieldReportId)
                                            ? strings.originalTitle
                                            : strings.generatedTitlePreview}
                                        value={value.summary}
                                    />
                                )}
                        </>
                    )}
                </FieldGroup>
                <FieldGroup
                    heading={strings.assistanceLabel}
                    description={strings.assistanceDescription}
                >
                    <BooleanInput
                        name="request_assistance"
                        ariaLabel={strings.assistanceLabel}
                        value={value.request_assistance}
                        onChange={onValueChange}
                        error={getErrorString(error?.request_assistance)}
                        withDeselect
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.nsAssistanceLabel}
                    description={strings.nsAssistanceDescription}
                >
                    <BooleanInput
                        name="ns_request_assistance"
                        ariaLabel={strings.nsAssistanceLabel}
                        value={value.ns_request_assistance}
                        onChange={onValueChange}
                        error={getErrorString(error?.ns_request_assistance)}
                        withDeselect
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default ContextFields;
