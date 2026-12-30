import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    DateInput,
    FieldGroup,
    FormSection,
    InlineView,
    SelectInput,
    TabPage,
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

import GoSingleFileInput from '#components/next/domain/GoSingleFileInput';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { type GoApiResponse } from '#utils/restRequest';

import {
    TYPE_ASSESSMENT,
    TYPE_IMMINENT,
} from '../common';
import { type PartialDref } from '../schema';
import NeedInput from './NeedInput';
import NsActionInput from './NSActionInput';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type NsActionOption = NonNullable<GlobalEnumsResponse['dref_national_society_action_title']>[number];
type NeedOption = NonNullable<GlobalEnumsResponse['dref_identified_need_title']>[number];

type Value = PartialDref;

function nsActionKeySelector(option: NsActionOption) {
    return option.key;
}
function needOptionKeySelector(option: NeedOption) {
    return option.key;
}

interface Props {
    value: Value;
    readOnly: boolean;
    setFieldValue: (...entries: EntriesAsList<Value>) => void;
    error: Error<Value> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    disabled?: boolean;
}

function Actions(props: Props) {
    const {
        value,
        readOnly,
        setFieldValue,
        error: formError,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        disabled,
    } = props;

    const [selectedNeed, setSelectedNeed] = useState<NeedOption['key'] | undefined>();
    const [selectedNsAction, setSelectedNsAction] = useState<NsActionOption['key'] | undefined>();

    const strings = useTranslation(i18n);

    const {
        dref_national_society_action_title: nsActionOptions,
        dref_identified_need_title: needOptions,
    } = useGlobalEnums();

    const error = getErrorObject(formError);

    const needs = useRepeatableList('needs_identified', value.needs_identified, setFieldValue);
    const needsError = getErrorObject(error?.needs_identified);

    const nsActions = useRepeatableList(
        'national_society_actions',
        value.national_society_actions,
        setFieldValue,
    );
    const nsActionsError = getErrorObject(error?.national_society_actions);

    const handleNeedAddButtonClick = useCallback(
        (title: NeedOption['key'] | undefined) => {
            needs.add({ title });
            setSelectedNeed(undefined);
        },
        [needs, setSelectedNeed],
    );

    const handleNsActionAddButtonClick = useCallback(
        (title: NsActionOption['key'] | undefined) => {
            nsActions.add({ title });
            setSelectedNsAction(undefined);
        },
        [nsActions, setSelectedNsAction],
    );

    const filteredNeedOptions = useMemo(
        () => needOptions?.filter(
            (need) => !value.needs_identified?.some(({ title }) => title === need.key),
        ),
        [needOptions, value],
    );
    const filteredNsActionOptions = useMemo(
        () => nsActionOptions?.filter(
            (nsAction) => !value.national_society_actions?.some(
                ({ title }) => title === nsAction.key,
            ),
        ),
        [nsActionOptions, value],
    );

    const needsIdentifiedTitleDisplayMap = listToMap(
        needOptions,
        (need) => need.key,
        (need) => need.value,
    );
    const nsActionTitleDisplayMap = listToMap(
        nsActionOptions,
        (nsAction) => nsAction.key,
        (nsAction) => nsAction.value,
    );

    return (
        <TabPage
            disabled={disabled}
            readOnly={readOnly}
        >
            <FormSection
                heading={strings.drefFormNationalSocietiesActions}
                description={strings.drefFormNationalSocietiesActionsDescription}
            >
                <FieldGroup heading={strings.drefFormDidNationalSocietyStartedSlow}>
                    <BooleanInput
                        name="did_national_society"
                        ariaLabel={strings.drefFormDidNationalSocietyStartedSlow}
                        value={value?.did_national_society}
                        onChange={setFieldValue}
                        error={getErrorString(error?.did_national_society)}
                    />
                </FieldGroup>
                {value.did_national_society && (
                    <FieldGroup
                        heading={strings.drefFormNsResponseStarted}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <DateInput
                            name="ns_respond_date"
                            ariaLabel={strings.drefFormNsResponseStarted}
                            value={value.ns_respond_date}
                            onChange={setFieldValue}
                            error={getErrorString(error?.ns_respond_date)}
                        />
                    </FieldGroup>
                )}
                {!readOnly && (
                    <FieldGroup
                        heading={strings.drefFormNationalSocietiesActionsLabel}
                        error={getErrorString(error?.national_society_actions)}
                    >
                        <InlineView
                            after={(
                                <Button
                                    name={selectedNsAction}
                                    onClick={handleNsActionAddButtonClick}
                                    disabled={isNotDefined(selectedNsAction) || disabled}
                                >
                                    {strings.drefFormAddButton}
                                </Button>
                            )}
                        >
                            <SelectInput
                                name={undefined}
                                ariaLabel={strings.drefFormNationalSocietiesActionsLabel}
                                options={filteredNsActionOptions}
                                keySelector={nsActionKeySelector}
                                labelSelector={stringValueSelector}
                                value={selectedNsAction}
                                onChange={setSelectedNsAction}
                            />
                        </InlineView>
                    </FieldGroup>
                )}
                {value?.national_society_actions?.map((nsAction) => (
                    <NsActionInput
                        key={nsAction.client_id}
                        value={nsAction}
                        onChange={nsActions.update}
                        onRemove={nsActions.remove}
                        error={getErrorObject(nsActionsError?.[nsAction.client_id])}
                        titleDisplayMap={nsActionTitleDisplayMap}
                    />
                ))}
            </FormSection>
            <FormSection
                heading={strings.ifrcNetworkActionsHeading}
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
                    description={strings.drefFormUNorOtherActorsDescription}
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
            {value?.type_of_dref !== TYPE_ASSESSMENT && (
                <FormSection
                    heading={strings.drefFormNeedsIdentified}
                >
                    {value?.type_of_dref !== TYPE_IMMINENT && (
                        <FieldGroup>
                            <GoSingleFileInput
                                name="assessment_report"
                                accept=".pdf, .docx, .pptx"
                                url="/api/v2/dref-files/"
                                value={value?.assessment_report}
                                onChange={setFieldValue}
                                error={getErrorString(error?.assessment_report)}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                                description={strings.drefFormUploadTargetingSupportingDescription}
                                clearable
                                useCurrentLanguageForMutation
                            >
                                {strings.drefFormAssessmentReportUploadButtonLabel}
                            </GoSingleFileInput>
                        </FieldGroup>
                    )}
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
                    {value?.type_of_dref !== TYPE_IMMINENT && (
                        <FieldGroup
                            heading={strings.drefFormGapsInAssessment}
                            description={(
                                <>
                                    {strings.drefFormGapsInAssessmentDescriptionHeading}
                                    <ul>
                                        <li>{strings.drefFormGapsInAssessmentDescriptionPoint1}</li>
                                        <li>{strings.drefFormGapsInAssessmentDescriptionPoint2}</li>
                                        <li>{strings.drefFormGapsInAssessmentDescriptionPoint3}</li>
                                        <li>{strings.drefFormGapsInAssessmentDescriptionPoint4}</li>
                                        <li>{strings.drefFormGapsInAssessmentDescriptionPoint5}</li>
                                    </ul>
                                </>
                            )}
                        >
                            <TextArea
                                name="identified_gaps"
                                label={strings.drefFormActionDescription}
                                value={value.identified_gaps}
                                onChange={setFieldValue}
                                error={getErrorString(error?.identified_gaps)}
                            />
                        </FieldGroup>
                    )}
                </FormSection>
            )}
        </TabPage>
    );
}

export default Actions;
