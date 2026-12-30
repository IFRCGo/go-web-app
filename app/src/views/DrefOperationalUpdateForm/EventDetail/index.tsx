import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    DateInput,
    FieldGroup,
    FormSection,
    NumberInput,
    RepeatableList,
    TabPage,
    TextArea,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    type VisibilityMap,
} from '@togglecorp/toggle-form';

import MultiFileObjectInput from '#components/next/domain/MultiFileObjectInput';
import SourceInformationInput from '#components/next/domain/SourceInformationInput';
import Link from '#components/next/Link';
import { DREF_ERF_URL } from '#utils/domain/dref';

import {
    ONSET_SUDDEN,
    TYPE_IMMINENT,
    TYPE_LOAN,
} from '../common';
import { type PartialOpsUpdate } from '../schema';

import i18n from './i18n.json';

type Value = PartialOpsUpdate;

interface Props {
    value: Value;
    visibility: VisibilityMap<Value>;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    readOnly: boolean;
    disabled?: boolean;
    operationTimeframeWarning: string | undefined;
    budgetWarning: string | undefined;
    geoWarning: string | undefined;
    peopleTargetedWarning: string | undefined;
}

function EventDetail(props: Props) {
    const strings = useTranslation(i18n);

    const {
        error: formError,
        setFieldValue,
        value,
        visibility,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        readOnly,
        disabled,
        operationTimeframeWarning,
        budgetWarning,
        geoWarning,
        peopleTargetedWarning,
    } = props;

    const error = getErrorObject(formError);

    const sourceInformation = useRepeatableList(
        'source_information',
        value.source_information,
        setFieldValue,
    );
    const sourceInformationError = getErrorObject(error?.source_information);

    const isImminent = value.type_of_dref === TYPE_IMMINENT;
    const isLoan = value.type_of_dref === TYPE_LOAN;
    const eventDateLabel = value.type_of_onset === ONSET_SUDDEN
        ? strings.drefFormEventDate
        : strings.drefFormSlowEventDate;
    const eventDescriptionLabel = isImminent
        ? strings.drefFormImminentDisaster
        : strings.drefFormWhatWhereWhen;
    const changingGeographicLocationLabel = strings
        .drefOperationalUpdateSummaryAreYouChangingGeographicalLocation;

    return (
        <TabPage
            disabled={disabled}
            readOnly={readOnly}
        >
            {visibility.changing_timeframe_operation && (
                <FormSection
                    heading={strings.drefOperationalUpdateSummaryChangeHeading}
                >
                    <FieldGroup
                        heading={strings.drefOperationalUpdateSummaryAreYouChangingTimeFrame}
                    >
                        <BooleanInput
                            name="changing_timeframe_operation"
                            ariaLabel={strings.drefOperationalUpdateSummaryAreYouChangingTimeFrame}
                            value={value.changing_timeframe_operation}
                            onChange={setFieldValue}
                            warning={operationTimeframeWarning}
                            error={getErrorString(error?.changing_timeframe_operation)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefOperationalUpdateSummaryAreYouChangingStrategy}
                    >
                        <BooleanInput
                            name="changing_operation_strategy"
                            ariaLabel={strings.drefOperationalUpdateSummaryAreYouChangingStrategy}
                            value={value.changing_operation_strategy}
                            onChange={setFieldValue}
                            error={getErrorString(error?.changing_operation_strategy)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefOperationalUpdateSummaryAreYouChangingTargetPopulation}
                    >
                        <BooleanInput
                            name="changing_target_population_of_operation"
                            ariaLabel={
                                strings.drefOperationalUpdateSummaryAreYouChangingTargetPopulation
                            }
                            value={value.changing_target_population_of_operation}
                            onChange={setFieldValue}
                            warning={peopleTargetedWarning}
                            error={getErrorString(error?.changing_target_population_of_operation)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={changingGeographicLocationLabel}>
                        <BooleanInput
                            name="changing_geographic_location"
                            ariaLabel={changingGeographicLocationLabel}
                            value={value.changing_geographic_location}
                            onChange={setFieldValue}
                            warning={geoWarning}
                            error={getErrorString(error?.changing_geographic_location)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefOperationalUpdateSummaryAreYouChangingBudget}>
                        <BooleanInput
                            name="changing_budget"
                            ariaLabel={strings.drefOperationalUpdateSummaryAreYouChangingBudget}
                            value={value.changing_budget}
                            onChange={setFieldValue}
                            warning={budgetWarning}
                            error={getErrorString(error?.changing_budget)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.drefOperationalUpdateSummaryRequestForSecondAllocation}
                    >
                        <BooleanInput
                            name="request_for_second_allocation"
                            ariaLabel={
                                strings.drefOperationalUpdateSummaryRequestForSecondAllocation
                            }
                            value={value.request_for_second_allocation}
                            onChange={setFieldValue}
                            error={getErrorString(error?.request_for_second_allocation)}
                        />
                    </FieldGroup>
                    {visibility.specified_trigger_met && (
                        <FieldGroup
                            heading={strings.drefOperationalUpdateEventMaterializeExplain}
                            description={
                                strings.drefOperationalUpdateEventMaterializeExplainDescription
                            }
                        >
                            <TextArea
                                name="specified_trigger_met"
                                ariaLabel={strings.drefOperationalUpdateEventMaterializeExplain}
                                placeholder={strings.drefOperationalUpdateSummaryExplain}
                                value={value.specified_trigger_met}
                                onChange={setFieldValue}
                                error={getErrorString(error?.specified_trigger_met)}
                            />
                        </FieldGroup>
                    )}
                    <FieldGroup heading={strings.drefOperationalUpdateSummaryExplain}>
                        <TextArea
                            name="summary_of_change"
                            ariaLabel={strings.drefOperationalUpdateSummaryExplain}
                            placeholder={strings.drefOperationalUpdateSummaryExplain}
                            value={value.summary_of_change}
                            onChange={setFieldValue}
                            error={getErrorString(error?.summary_of_change)}
                        />
                    </FieldGroup>
                </FormSection>
            )}
            <FormSection
                heading={strings.drefFormDescriptionEvent}
            >
                {visibility.event_text && (
                    <FieldGroup heading={strings.drefFormApproximateDateOfImpact}>
                        <TextArea
                            name="event_text"
                            ariaLabel={strings.drefFormApproximateDateOfImpact}
                            value={value.event_text}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_text)}
                        />
                    </FieldGroup>
                )}
                {visibility.event_date && (
                    <FieldGroup
                        heading={eventDateLabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <DateInput
                            name="event_date"
                            ariaLabel={eventDateLabel}
                            value={value.event_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_date)}
                        />
                    </FieldGroup>
                )}
                <FieldGroup
                    heading={strings.numericDetails}
                    description={(
                        <Link
                            href={DREF_ERF_URL}
                            variant="underline"
                            external
                        >
                            {strings.drefFormClickEmergencyResponseFramework}
                        </Link>
                    )}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="number_of_people_affected"
                        label={isImminent
                            ? strings.drefFormRiskPeopleLabel
                            : strings.drefFormPeopleAffected}
                        hint={isImminent
                            ? strings.drefFormPeopleAffectedDescriptionImminent
                            : strings.drefFormPeopleAffectedDescriptionSlowSudden}
                        value={value?.number_of_people_affected}
                        onChange={setFieldValue}
                        error={getErrorString(error?.number_of_people_affected)}
                    />
                    {visibility.people_in_need && (
                        <NumberInput
                            name="people_in_need"
                            label={isImminent
                                ? strings.drefFormEstimatedPeopleInNeed
                                : strings.drefFormPeopleInNeed}
                            hint={isImminent
                                ? strings.drefFormPeopleInNeedDescriptionImminent
                                : strings.drefFormPeopleInNeedDescriptionSlowSudden}
                            value={value?.people_in_need}
                            onChange={setFieldValue}
                            error={getErrorString(error?.people_in_need)}
                        />
                    )}
                    <NumberInput
                        name="estimated_number_of_affected_male"
                        label={strings.drefFormAffectedMaleLabel}
                        value={value?.estimated_number_of_affected_male}
                        onChange={setFieldValue}
                        error={getErrorString(error?.estimated_number_of_affected_male)}
                    />
                    <NumberInput
                        name="estimated_number_of_affected_female"
                        label={strings.drefFormAffectedFemaleLabel}
                        value={value?.estimated_number_of_affected_female}
                        onChange={setFieldValue}
                        error={getErrorString(error?.estimated_number_of_affected_female)}
                    />
                    <NumberInput
                        name="estimated_number_of_affected_girls_under_18"
                        label={strings.drefFormAffectedMinorGirlsLabel}
                        value={value?.estimated_number_of_affected_girls_under_18}
                        onChange={setFieldValue}
                        error={getErrorString(error?.estimated_number_of_affected_girls_under_18)}
                    />
                    <NumberInput
                        name="estimated_number_of_affected_boys_under_18"
                        label={strings.drefFormAffectedMinorBoysLabel}
                        value={value?.estimated_number_of_affected_boys_under_18}
                        onChange={setFieldValue}
                        error={getErrorString(error?.estimated_number_of_affected_boys_under_18)}
                    />
                </FieldGroup>
                {isLoan && (
                    <FieldGroup heading={strings.drefOperationalUpdateAllocationSoFarForTypeLoan}>
                        <NumberInput
                            name="total_dref_allocation"
                            ariaLabel={strings.drefOperationalUpdateAllocationSoFarForTypeLoan}
                            value={value?.total_dref_allocation}
                            onChange={setFieldValue}
                            error={getErrorString(error?.total_dref_allocation)}
                        />
                    </FieldGroup>
                )}
                {visibility.event_description && (
                    <FieldGroup
                        heading={eventDescriptionLabel}
                        description={!isImminent && (
                            <>
                                {strings.drefFormWhatWhereWhenDescriptionHeading}
                                <ol>
                                    <li>{strings.drefFormWhatWhereWhenDescriptionPoint1}</li>
                                    <li>{strings.drefFormWhatWhereWhenDescriptionPoint2}</li>
                                    <li>{strings.drefFormWhatWhereWhenDescriptionPoint3}</li>
                                </ol>
                            </>
                        )}
                    >
                        <TextArea
                            name="event_description"
                            ariaLabel={eventDescriptionLabel}
                            value={value.event_description}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_description)}
                        />
                    </FieldGroup>
                )}
                {visibility.anticipatory_actions && (
                    <FieldGroup
                        heading={strings.drefFormTargetCommunities}
                        description={strings.drefFormTargetCommunitiesDescription}
                    >
                        <TextArea
                            name="anticipatory_actions"
                            ariaLabel={strings.drefFormTargetCommunities}
                            value={value.anticipatory_actions}
                            onChange={setFieldValue}
                            error={getErrorString(error?.anticipatory_actions)}
                        />
                    </FieldGroup>
                )}
                {visibility.images_file && (
                    <FieldGroup
                        heading={strings.drefFormUploadPhotos}
                        description={strings.drefFormUploadPhotosLimitation}
                    >
                        <MultiFileObjectInput
                            name="images_file"
                            url="/api/v2/dref-files/multiple/"
                            accept="image/*"
                            value={value.images_file}
                            onChange={setFieldValue}
                            error={getErrorObject(error?.images_file)}
                            fileIdToUrlMap={fileIdToUrlMap}
                            setFileIdToUrlMap={setFileIdToUrlMap}
                            useCurrentLanguageForMutation
                        >
                            {strings.drefOperationalUpdateFormSelectImages}
                        </MultiFileObjectInput>
                    </FieldGroup>
                )}
                {visibility.event_scope && (
                    <FieldGroup
                        heading={strings.drefFormScopeAndScaleEvent}
                        description={strings.drefFormScopeAndScaleDescription}
                    >
                        <TextArea
                            name="event_scope"
                            ariaLabel={strings.drefFormScopeAndScaleEvent}
                            value={value.event_scope}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_scope)}
                        />
                    </FieldGroup>
                )}
                {visibility.source_information && (
                    <FieldGroup
                        heading={strings.drefFormSourceInformationTitle}
                        description={strings.drefFormSourceInformationDescription}
                    >
                        <RepeatableList
                            addLabel={strings.drefFormSourceInformationAddButton}
                            onAdd={sourceInformation.add}
                            error={getErrorString(error?.source_information)}
                        >
                            {value.source_information?.map((source) => (
                                <SourceInformationInput
                                    key={source.client_id}
                                    value={source}
                                    onChange={sourceInformation.update}
                                    onRemove={sourceInformation.remove}
                                    error={getErrorObject(
                                        sourceInformationError?.[source.client_id],
                                    )}
                                />
                            ))}
                        </RepeatableList>
                    </FieldGroup>
                )}
            </FormSection>
        </TabPage>
    );
}

export default EventDetail;
