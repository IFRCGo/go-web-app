import { useState } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    FieldGroup,
    FormSection,
    InlineView,
    SelectInput,
    TextArea,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import { stringValueSelector } from '@ifrc-go/ui/utils';
import {
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import TabPage from '#components/TabPage';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { type GoApiResponse } from '#utils/restRequest';

import {
    TYPE_ASSESSMENT,
    TYPE_IMMINENT,
} from '../common';
import { type PartialFinalReport } from '../schema';
import NeedInput from './NeedInput';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type NeedOption = NonNullable<GlobalEnumsResponse['dref_identified_need_title']>[number];

type Value = PartialFinalReport;

function needOptionKeySelector(option: NeedOption) {
    return option.key;
}

interface Props {
    value: Value;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    readOnly: boolean;
    disabled?: boolean;
}

function Actions(props: Props) {
    const {
        value,
        setFieldValue,
        error: formError,
        readOnly,
        disabled,
    } = props;

    const [selectedNeed, setSelectedNeed] = useState<NeedOption['key'] | undefined>();

    const strings = useTranslation(i18n);

    const {
        dref_identified_need_title: needOptions,
    } = useGlobalEnums();

    const error = getErrorObject(formError);

    const needs = useRepeatableList('needs_identified', value.needs_identified, setFieldValue);
    const needsError = getErrorObject(error?.needs_identified);

    const handleNeedAddButtonClick = (title: NeedOption['key'] | undefined) => {
        needs.add({ title });
        setSelectedNeed(undefined);
    };

    const filteredNeedOptions = needOptions?.filter(
        (need) => !value.needs_identified?.some(({ title }) => title === need.key),
    );

    const needsIdentifiedTitleDisplayMap = listToMap(
        needOptions,
        (need) => need.key,
        (need) => need.value,
    );

    return (
        <TabPage>
            <FormSection
                heading={strings.finalReportNationalSocietiesActions}
                description={strings.drefFormNationalSocietiesActionsDescription}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup heading={strings.finalReportHaveNationalSocietyConducted}>
                    <BooleanInput
                        name="has_national_society_conducted"
                        ariaLabel={strings.finalReportHaveNationalSocietyConducted}
                        value={value?.has_national_society_conducted}
                        onChange={setFieldValue}
                        error={getErrorString(error?.has_national_society_conducted)}
                    />
                </FieldGroup>
                {value.has_national_society_conducted === true && (
                    <FieldGroup heading={strings.finalReportDescriptionOfAdditionalActivities}>
                        <TextArea
                            name="national_society_conducted_description"
                            ariaLabel={strings.finalReportDescriptionOfAdditionalActivities}
                            value={value.national_society_conducted_description}
                            onChange={setFieldValue}
                            error={getErrorString(error?.national_society_conducted_description)}
                        />
                    </FieldGroup>
                )}
            </FormSection>
            <FormSection
                heading={strings.ifrcNetworkActionsHeading}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefFormIfrc}
                    description={strings.drefFormIfrcDescription}
                >
                    <TextArea
                        name="ifrc"
                        label={strings.drefFormActionDescription}
                        value={value.ifrc}
                        onChange={setFieldValue}
                        error={getErrorString(error?.ifrc)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormPartnerNationalSociety}
                    description={strings.drefFormPartnerNationalSocietyDescription}
                >
                    <TextArea
                        name="partner_national_society"
                        ariaLabel={strings.drefFormPartnerNationalSociety}
                        value={value.partner_national_society}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partner_national_society)}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.icrcActionsHeading}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefFormIcrc}
                    description={strings.drefFormIcrcDescription}
                >
                    <TextArea
                        name="icrc"
                        label={strings.drefFormActionDescription}
                        value={value.icrc}
                        onChange={setFieldValue}
                        error={getErrorString(error?.icrc)}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.drefFormNationalOtherActors}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup heading={strings.drefFormInternationalAssistance}>
                    <BooleanInput
                        name="government_requested_assistance"
                        ariaLabel={strings.drefFormInternationalAssistance}
                        value={value.government_requested_assistance}
                        onChange={setFieldValue}
                        error={getErrorString(error?.government_requested_assistance)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormNationalAuthorities}
                    description={strings.drefFormNationalAuthoritiesDescription}
                >
                    <TextArea
                        name="national_authorities"
                        label={strings.drefFormActionDescription}
                        value={value.national_authorities}
                        onChange={setFieldValue}
                        error={getErrorString(error?.national_authorities)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormUNorOtherActors}
                    description={strings.drefFormNationalAuthoritiesDescription}
                >
                    <TextArea
                        name="un_or_other_actor"
                        label={strings.drefFormActionDescription}
                        value={value.un_or_other_actor}
                        onChange={setFieldValue}
                        error={getErrorString(error?.un_or_other_actor)}
                    />
                </FieldGroup>
                <FieldGroup heading={strings.drefFormCoordinationMechanism}>
                    <BooleanInput
                        name="is_there_major_coordination_mechanism"
                        ariaLabel={strings.drefFormCoordinationMechanism}
                        value={value.is_there_major_coordination_mechanism}
                        onChange={setFieldValue}
                        error={getErrorString(error?.is_there_major_coordination_mechanism)}
                    />
                    {value.is_there_major_coordination_mechanism && (
                        <TextArea
                            name="major_coordination_mechanism"
                            label={strings.drefFormActionDescription}
                            hint={strings.drefFormCoordinationMechanismDescription}
                            value={value.major_coordination_mechanism}
                            onChange={setFieldValue}
                            error={getErrorString(error?.major_coordination_mechanism)}
                        />
                    )}
                </FieldGroup>
            </FormSection>
            {/* NOTE: This condition was not there before */}
            {value?.type_of_dref !== TYPE_ASSESSMENT && (
                <FormSection
                    heading={value?.type_of_dref === TYPE_IMMINENT
                        ? strings.drefFormImminentNeedsIdentified
                        : strings.drefFormNeedsIdentified}
                    disabled={disabled}
                    readOnly={readOnly}
                >
                    {!readOnly && (
                        <FieldGroup
                            heading={strings.drefFormActionFieldsLabel}
                            error={getErrorString(error?.needs_identified)}
                        >
                            <InlineView
                                after={(
                                    <Button
                                        name={selectedNeed}
                                        onClick={handleNeedAddButtonClick}
                                        disabled={isNotDefined(selectedNeed) || disabled}
                                    >
                                        {strings.drefFormAddButton}
                                    </Button>
                                )}
                            >
                                <SelectInput
                                    name={undefined}
                                    ariaLabel={strings.drefFormActionFieldsLabel}
                                    options={filteredNeedOptions}
                                    keySelector={needOptionKeySelector}
                                    labelSelector={stringValueSelector}
                                    value={selectedNeed}
                                    onChange={setSelectedNeed}
                                />
                            </InlineView>
                        </FieldGroup>
                    )}
                    {value?.needs_identified?.map((need) => (
                        <NeedInput
                            key={need.client_id}
                            value={need}
                            onChange={needs.update}
                            onRemove={needs.remove}
                            error={getErrorObject(needsError?.[need.client_id])}
                            titleDisplayMap={needsIdentifiedTitleDisplayMap}
                        />
                    ))}
                </FormSection>
            )}
        </TabPage>
    );
}

export default Actions;
