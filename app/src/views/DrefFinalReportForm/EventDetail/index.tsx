import { useTranslation } from '@ifrc-go/ui/hooks';
import {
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
} from '../common';
import { type PartialFinalReport } from '../schema';

import i18n from './i18n.json';

type Value = PartialFinalReport;

interface Props {
    value: Value;
    visibility: VisibilityMap<Value>;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    readOnly: boolean;
    disabled?: boolean;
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
    } = props;

    const error = getErrorObject(formError);

    const sourceInformation = useRepeatableList(
        'source_information',
        value.source_information,
        setFieldValue,
    );
    const sourceInformationError = getErrorObject(error?.source_information);

    const isImminent = value.type_of_dref === TYPE_IMMINENT;
    const eventDateLabel = value.type_of_onset === ONSET_SUDDEN
        ? strings.drefFormEventDate
        : strings.drefFormSlowEventDate;
    const eventDescriptionLabel = isImminent
        ? strings.drefFormImminentDisaster
        : strings.drefFormWhatWhereWhen;
    const eventScopeLabel = isImminent
        ? strings.drefFormEventsImpact
        : strings.drefFormScopeAndScaleEvent;

    return (
        <TabPage
            disabled={disabled}
            readOnly={readOnly}
        >
            <FormSection
                heading={strings.drefFormDescriptionEvent}
            >
                {visibility.event_date && (
                    <FieldGroup heading={eventDateLabel}>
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
                            label={strings.drefFormPeopleInNeed}
                            hint={strings.drefFormPeopleInNeedDescriptionSlowSudden}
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
                <FieldGroup
                    heading={eventDescriptionLabel}
                    description={isImminent ? strings.drefFormImminentDisasterGuidance : (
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
                            {strings.drefFinalReportFormSelectImages}
                        </MultiFileObjectInput>
                    </FieldGroup>
                )}
                {/* FIXME: The logic is not present in Final Form */}
                {visibility.event_scope && (
                    <FieldGroup
                        heading={eventScopeLabel}
                        description={isImminent
                            ? strings.drefFormEventsImpactDescription
                            : strings.drefFormScopeAndScaleDescription}
                    >
                        <TextArea
                            name="event_scope"
                            ariaLabel={eventScopeLabel}
                            value={value.event_scope}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_scope)}
                        />
                    </FieldGroup>
                )}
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
                                error={getErrorObject(sourceInformationError?.[source.client_id])}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default EventDetail;
