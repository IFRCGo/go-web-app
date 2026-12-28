import { useCallback } from 'react';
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
    TextInput,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import GoSingleFileInput from '#components/next/domain/GoSingleFileInput';
import MultiFileObjectInput from '#components/next/domain/MultiFileObjectInput';
import SourceInformationInput from '#components/next/domain/SourceInformationInput';
import Link from '#components/next/Link';
import { DREF_ERF_URL } from '#utils/domain/dref';

import {
    ONSET_SUDDEN,
    TYPE_IMMINENT,
    TYPE_LOAN,
    TYPE_RESPONSE,
} from '../common';
import { type PartialDref } from '../schema';

import i18n from './i18n.json';

type Value = PartialDref;

interface Props {
    value: Value;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    disabled?: boolean;
    readOnly?: boolean;
}

function EventDetail(props: Props) {
    const strings = useTranslation(i18n);

    const {
        error: formError,
        setFieldValue,
        value,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        disabled,
        readOnly,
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
    const isResponseOrAssessment = !isLoan && !isImminent;
    const isRecurrentEvent = value.did_ns_request_fund
        && value.did_ns_respond
        && value.did_it_affect_same_population
        && value.did_it_affect_same_area;

    const handleDidItAffectSafeAreaChange = useCallback(
        (newValue: boolean | undefined) => {
            setFieldValue(newValue, 'did_it_affect_same_area');
            setFieldValue(undefined, 'did_it_affect_same_population');
            setFieldValue(undefined, 'did_ns_respond');
            setFieldValue(undefined, 'did_ns_request_fund');
            setFieldValue(undefined, 'ns_request_text');
        },
        [setFieldValue],
    );

    const handleDidItAffectSamePopulationChange = useCallback(
        (newValue: boolean | undefined) => {
            setFieldValue(newValue, 'did_it_affect_same_population');
            setFieldValue(undefined, 'did_ns_respond');
            setFieldValue(undefined, 'did_ns_request_fund');
            setFieldValue(undefined, 'ns_request_text');
        },
        [setFieldValue],
    );

    const handleDidNsRespondChange = useCallback(
        (newValue: boolean | undefined) => {
            setFieldValue(newValue, 'did_ns_respond');
            setFieldValue(undefined, 'did_ns_request_fund');
            setFieldValue(undefined, 'ns_request_text');
        },
        [setFieldValue],
    );

    const handleDidNsRequestFundChange = useCallback(
        (newValue: boolean | undefined) => {
            setFieldValue(newValue, 'did_ns_request_fund');
            setFieldValue(undefined, 'ns_request_text');
        },
        [setFieldValue],
    );

    const sourceInformationInput = (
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
    );

    return (
        <TabPage
            disabled={disabled}
            readOnly={readOnly}
        >
            {value.type_of_dref === TYPE_RESPONSE && (
                <FormSection
                    heading={strings.drefFormPreviousOperations}
                    description={resolveToComponent(
                        strings.drefOperationalLearningPlatformLabel,
                        {
                            clickHereLink: (
                                <Link
                                    to="operationalLearning"
                                    variant="underline"
                                    external
                                >
                                    {strings.clickHereLinkLabel}
                                </Link>
                            ),
                        },
                    )}
                >
                    <FieldGroup heading={strings.drefFormAffectSameArea}>
                        <BooleanInput
                            name="did_it_affect_same_area"
                            ariaLabel={strings.drefFormAffectSameArea}
                            value={value.did_it_affect_same_area}
                            onChange={handleDidItAffectSafeAreaChange}
                            error={getErrorString(error?.did_it_affect_same_area)}
                        />
                    </FieldGroup>
                    {value.did_it_affect_same_area && (
                        <FieldGroup heading={strings.drefFormAffectedThePopulationTitle}>
                            <BooleanInput
                                name="did_it_affect_same_population"
                                ariaLabel={strings.drefFormAffectedThePopulationTitle}
                                value={value.did_it_affect_same_population}
                                onChange={handleDidItAffectSamePopulationChange}
                                error={getErrorString(error?.did_it_affect_same_population)}
                            />
                        </FieldGroup>
                    )}
                    {value.did_it_affect_same_population && (
                        <FieldGroup heading={strings.drefFormNsRespond}>
                            <BooleanInput
                                name="did_ns_respond"
                                ariaLabel={strings.drefFormNsRespond}
                                value={value.did_ns_respond}
                                onChange={handleDidNsRespondChange}
                                error={getErrorString(error?.did_ns_respond)}
                            />
                        </FieldGroup>
                    )}
                    {value.did_ns_respond && (
                        <FieldGroup heading={strings.drefFormNsRequestFund}>
                            <BooleanInput
                                name="did_ns_request_fund"
                                ariaLabel={strings.drefFormNsRequestFund}
                                value={value.did_ns_request_fund}
                                onChange={handleDidNsRequestFundChange}
                                error={getErrorString(error?.did_ns_request_fund)}
                            />
                        </FieldGroup>
                    )}
                    {value.did_ns_request_fund && (
                        <FieldGroup heading={strings.drefFormNsFundingDetail}>
                            <TextInput
                                name="ns_request_text"
                                ariaLabel={strings.drefFormNsFundingDetail}
                                placeholder={strings.drefFormNsFundingDetailDescription}
                                value={value.ns_request_text}
                                onChange={setFieldValue}
                                error={getErrorString(error?.ns_request_text)}
                            />
                        </FieldGroup>
                    )}
                    {isRecurrentEvent && (
                        <FieldGroup heading={strings.drefFormRecurrentText}>
                            <TextArea
                                name="dref_recurrent_text"
                                ariaLabel={strings.drefFormRecurrentText}
                                value={value.dref_recurrent_text}
                                onChange={setFieldValue}
                                error={getErrorString(error?.dref_recurrent_text)}
                            />
                        </FieldGroup>
                    )}
                    <FieldGroup
                        heading={strings.drefFormLessonsLearnedTitle}
                        description={strings.drefFormLessonsLearnedDescription}
                    >
                        <TextArea
                            name="lessons_learned"
                            ariaLabel={strings.drefFormLessonsLearnedTitle}
                            value={value.lessons_learned}
                            onChange={setFieldValue}
                            error={getErrorString(error?.lessons_learned)}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.drefFormChildSafeguardingRiskAnalysisTitle}>
                        <BooleanInput
                            name="complete_child_safeguarding_risk"
                            ariaLabel={strings.drefFormChildSafeguardingRiskAnalysisTitle}
                            value={value.complete_child_safeguarding_risk}
                            onChange={setFieldValue}
                            error={getErrorString(error?.complete_child_safeguarding_risk)}
                        />
                        <TextArea
                            name="child_safeguarding_risk_level"
                            label={strings.drefFormChildSafeguardingRiskLevelLabel}
                            value={value.child_safeguarding_risk_level}
                            onChange={setFieldValue}
                            error={getErrorString(error?.child_safeguarding_risk_level)}
                        />
                    </FieldGroup>
                </FormSection>
            )}
            <FormSection
                heading={strings.drefFormDescriptionEvent}
            >
                {!isImminent && (
                    <FieldGroup
                        heading={value.type_of_onset === ONSET_SUDDEN
                            ? strings.drefFormEventDate
                            : strings.drefFormSlowEventDate}
                    >
                        <DateInput
                            name="event_date"
                            ariaLabel={value.type_of_onset === ONSET_SUDDEN
                                ? strings.drefFormEventDate
                                : strings.drefFormSlowEventDate}
                            value={value.event_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_date)}
                        />
                    </FieldGroup>
                )}
                <FieldGroup
                    heading={strings.numericDetailsSectionTitle}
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
                        name="num_affected"
                        label={isImminent
                            ? strings.drefFormRiskPeopleLabel
                            : strings.drefFormPeopleAffected}
                        hint={isImminent
                            ? strings.drefFormPeopleAffectedDescriptionImminent
                            : strings.drefFormPeopleAffectedDescriptionSlowSudden}
                        value={value?.num_affected}
                        onChange={setFieldValue}
                        error={getErrorString(error?.num_affected)}
                    />
                    {isResponseOrAssessment && (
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
                {isLoan && (
                    <FieldGroup
                        heading={strings.drefFormRequestAmountForTypeLoan}
                        description={strings.drefFormRequestAmountDescriptionForTypeLoan}
                    >
                        <NumberInput
                            name="amount_requested"
                            ariaLabel={strings.drefFormRequestAmountForTypeLoan}
                            value={value?.amount_requested}
                            onChange={setFieldValue}
                            error={getErrorString(error?.amount_requested)}
                        />
                    </FieldGroup>
                )}
                {isResponseOrAssessment && (
                    <FieldGroup
                        heading={strings.drefFormWhatWhereWhen}
                        description={(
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
                            ariaLabel={strings.drefFormWhatWhereWhen}
                            value={value.event_description}
                            onChange={setFieldValue}
                            error={getErrorString(error?.event_description)}
                        />
                    </FieldGroup>
                )}
                {value.type_of_dref === TYPE_RESPONSE && (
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
                {isResponseOrAssessment && (
                    <>
                        {sourceInformationInput}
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
                                {strings.drefFormSelectImages}
                            </MultiFileObjectInput>
                        </FieldGroup>
                    </>
                )}
                {isImminent && (
                    <>
                        <FieldGroup heading={strings.drefHazardExpectedLabel}>
                            <DateInput
                                name="hazard_date"
                                ariaLabel={strings.drefHazardExpectedLabel}
                                value={value.hazard_date}
                                onChange={setFieldValue}
                                error={getErrorString(error?.hazard_date)}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.drefHazardExpectedTitle}
                            description={strings.drefHazardExpectedDescription}
                        >
                            <TextArea
                                name="hazard_date_and_location"
                                ariaLabel={strings.drefHazardExpectedTitle}
                                value={value.hazard_date_and_location}
                                onChange={setFieldValue}
                                error={getErrorString(error?.hazard_date_and_location)}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading={strings.drefHazardTitle}
                            description={strings.drefHazardDescription}
                        >
                            <TextArea
                                name="hazard_vulnerabilities_and_risks"
                                ariaLabel={strings.drefHazardTitle}
                                value={value.hazard_vulnerabilities_and_risks}
                                onChange={setFieldValue}
                                error={getErrorString(error?.hazard_vulnerabilities_and_risks)}
                            />
                        </FieldGroup>
                        {sourceInformationInput}
                        <FieldGroup heading={strings.drefFormUploadSupportingDocument}>
                            <GoSingleFileInput
                                name="scenario_analysis_supporting_document"
                                accept=".pdf, .docx, .pptx"
                                url="/api/v2/dref-files/"
                                value={value.scenario_analysis_supporting_document}
                                onChange={setFieldValue}
                                error={getErrorString(
                                    error?.scenario_analysis_supporting_document,
                                )}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                clearable
                                useCurrentLanguageForMutation
                            >
                                {strings.drefFormUploadSupportingDocumentButton}
                            </GoSingleFileInput>
                        </FieldGroup>
                    </>
                )}
            </FormSection>
        </TabPage>
    );
}

export default EventDetail;
