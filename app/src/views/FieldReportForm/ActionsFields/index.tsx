import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    FormSection,
    NumberInput,
    RadioInput,
    SelectInput,
    TabPage,
    TextArea,
} from '@ifrc-go/ui/next';
import { stringValueSelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    useFormArray,
} from '@togglecorp/toggle-form';

import { type GlobalEnums } from '#contexts/domain';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import {
    type CategoryType,
    type OrganizationType,
    type ReportType,
} from '#utils/constants';
import { type GoApiResponse } from '#utils/restRequest';

import { type PartialFormValue } from '../common';
import ActionInput, { type ActionValue } from '../EarlyActionsFields/ActionInput';

import i18n from './i18n.json';

type ExternalPartnerOptions = GoApiResponse<'/api/v2/external_partner/'>['results'];
type SupportedActivityOptions = GoApiResponse<'/api/v2/supported_activity/'>['results'];
type BulletinOption = NonNullable<GlobalEnums['api_field_report_bulletin']>[number];

interface NamedOption {
    id: number;
    name?: string | null;
}

function idSelector(option: NamedOption) {
    return option.id;
}
function nameSelector(option: NamedOption) {
    return option.name ?? '?';
}
function bulletinKeySelector(option: BulletinOption) {
    return option.key;
}

interface OrganizationOption {
    key: OrganizationType;
    title: string;
    description: string;
}

interface Props {
    reportType: ReportType;
    error: Error<PartialFormValue> | undefined;
    onValueChange: (...entries: EntriesAsList<PartialFormValue>) => void;
    value: PartialFormValue;
    externalPartnerOptions: ExternalPartnerOptions | undefined;
    supportedActivityOptions: SupportedActivityOptions | undefined;
    actionOptions: Record<
        OrganizationType,
        { id: number; name?: string | null, category?: CategoryType }[]
    > | undefined;
}

function ActionsFields(props: Props) {
    const strings = useTranslation(i18n);

    const {
        error: formError,
        onValueChange,
        value,
        actionOptions,
        reportType,
        externalPartnerOptions,
        supportedActivityOptions,
    } = props;

    const error = getErrorObject(formError);

    const {
        api_field_report_bulletin: bulletinOptions,
    } = useGlobalEnums();

    const organizations: OrganizationOption[] = [
        {
            key: 'NTLS',
            title: strings.checkboxSectionsNSActionsEVTEPILabel,
            description: strings.checkboxSectionsNSActionsEVTEPIDescription,
        },
        {
            key: 'FDRN',
            title: strings.checkboxSectionsFederationActionsEVTEPILabel,
            description: strings.checkboxSectionsFederationActionsEVTEPIDescription,
        },
        {
            key: 'PNS',
            title: strings.checkboxSectionsPNSActionsEVTLabel,
            description: strings.checkboxSectionsPNSActionsEVTEPIDescription,
        },
    ];

    const mapping = listToMap(
        value.actions_taken,
        (item) => item.organization,
        (_, __, index) => index,
    );

    const actionsTakenListError = getErrorString(error?.actions_taken);
    const actionsError = getErrorObject(error?.actions_taken);

    // FIXME: We might need to use useFormArrayWithEmptyCheck
    const {
        setValue: setActionValue,
    } = useFormArray<'actions_taken', ActionValue>(
        'actions_taken',
        onValueChange,
    );

    if (reportType === 'COVID') {
        return (
            <TabPage>
                <FormSection heading={strings.actionTakenTitle}>
                    <FieldGroup
                        withFullWidth
                        layoutOptions={{ numPreferredColumns: 3 }}
                    >
                        <NumberInput
                            label={strings.section1FieldsAssistedGovEVTEPILabel}
                            name="gov_num_assisted"
                            value={value.gov_num_assisted}
                            onChange={onValueChange}
                            error={getErrorString(error?.gov_num_assisted)}
                        />
                        <NumberInput
                            label={strings.section1FieldsAssistedRCRCEVTEPILabel}
                            hint={strings.tooltipDescriptionRCRC}
                            name="num_assisted"
                            value={value.num_assisted}
                            onChange={onValueChange}
                            error={getErrorString(error?.num_assisted)}
                        />
                        <NumberInput
                            label={strings.section1FieldsLocalStaffEVTEPILabel}
                            hint={strings.tooltipDescriptionNS}
                            name="num_localstaff"
                            value={value.num_localstaff}
                            onChange={onValueChange}
                            error={getErrorString(error?.num_localstaff)}
                        />
                        <NumberInput
                            label={strings.section1FieldsVolunteersEVTEPILabel}
                            hint={strings.tooltipDescriptionVolunteers}
                            name="num_volunteers"
                            value={value.num_volunteers}
                            onChange={onValueChange}
                            error={getErrorString(error?.num_volunteers)}
                        />
                    </FieldGroup>
                    {isDefined(actionsTakenListError) && (
                        <FieldGroup error={actionsTakenListError} />
                    )}
                    {organizations.map((organization) => {
                        const index = mapping?.[organization.key];
                        return (
                            <ActionInput
                                key={organization.key}
                                heading={organization.title}
                                description={organization.description}
                                name={index}
                                organizationType={organization.key}
                                value={isDefined(index) ? value.actions_taken?.[index] : undefined}
                                error={isDefined(index)
                                    ? actionsError?.[organization.key]
                                    : undefined}
                                onChange={setActionValue}
                                actionOptions={actionOptions?.[organization.key]}
                                reportType={reportType}
                                healthNotes={(
                                    <TextArea
                                        label={strings.actionFieldsNotesLabel}
                                        name="notes_health"
                                        onChange={onValueChange}
                                        value={value?.notes_health}
                                        error={getErrorString(error?.notes_health)}
                                        placeholder={strings.actionsNotesPlaceholder}
                                    />
                                )}
                                nsNotes={(
                                    <TextArea
                                        label={strings.actionFieldsNotesLabel}
                                        name="notes_ns"
                                        onChange={onValueChange}
                                        value={value?.notes_ns}
                                        error={getErrorString(error?.notes_ns)}
                                        placeholder={strings.actionsNotesPlaceholder}
                                    />
                                )}
                                socioecoNotes={(
                                    <TextArea
                                        label={strings.actionFieldsNotesLabel}
                                        name="notes_socioeco"
                                        onChange={onValueChange}
                                        value={value?.notes_socioeco}
                                        error={getErrorString(error?.notes_socioeco)}
                                        placeholder={strings.actionsNotesPlaceholder}
                                    />
                                )}
                            />
                        );
                    })}
                    <FieldGroup
                        heading={strings.actionsOthersEVTEPILabel}
                        description={strings.actionsOthersEPICOVDescription}
                    >
                        <TextArea
                            name="actions_others"
                            ariaLabel={strings.actionsOthersEVTEPILabel}
                            value={value.actions_others}
                            onChange={onValueChange}
                            error={getErrorString(error?.actions_others)}
                            placeholder={strings.othersActionsPlaceholder}
                        />
                    </FieldGroup>
                    <FieldGroup heading={strings.combinedLabelExternalSupported}>
                        <SelectInput
                            name="external_partners"
                            label={strings.externalPartnersInputLabel}
                            multiple
                            value={value.external_partners}
                            error={getErrorString(error?.external_partners)}
                            keySelector={idSelector}
                            labelSelector={nameSelector}
                            options={externalPartnerOptions}
                            onChange={onValueChange}
                        />
                        <SelectInput
                            name="supported_activities"
                            label={strings.supportedActivitiesInputLabel}
                            multiple
                            value={value.supported_activities}
                            error={getErrorString(error?.supported_activities)}
                            keySelector={idSelector}
                            labelSelector={nameSelector}
                            options={supportedActivityOptions}
                            onChange={onValueChange}
                        />
                    </FieldGroup>
                </FormSection>
            </TabPage>
        );
    }

    return (
        <TabPage>
            <FormSection heading={strings.actionTakenTitle}>
                <FieldGroup
                    withFullWidth
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.section1FieldsAssistedGovEVTEPILabel}
                        name="gov_num_assisted"
                        value={value.gov_num_assisted}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_assisted)}
                    />
                    <NumberInput
                        label={strings.section1FieldsAssistedRCRCEVTEPILabel}
                        name="num_assisted"
                        value={value.num_assisted}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_assisted)}
                    />
                    <NumberInput
                        label={strings.section1FieldsLocalStaffEVTEPILabel}
                        name="num_localstaff"
                        value={value.num_localstaff}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_localstaff)}
                    />
                    <NumberInput
                        label={strings.section1FieldsVolunteersEVTEPILabel}
                        name="num_volunteers"
                        value={value.num_volunteers}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_volunteers)}
                    />
                    <NumberInput
                        label={strings.section1FieldsExpatsEVTEPILabel}
                        hint={strings.section1FieldsExpatsEVTEPIDescription}
                        name="num_expats_delegates"
                        value={value.num_expats_delegates}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_expats_delegates)}
                    />
                </FieldGroup>
                {isDefined(actionsTakenListError) && (
                    <FieldGroup error={actionsTakenListError} />
                )}
                {organizations.map((organization) => {
                    const index = mapping?.[organization.key];
                    return (
                        <ActionInput
                            key={organization.key}
                            heading={organization.title}
                            description={organization.description}
                            name={index}
                            organizationType={organization.key}
                            value={isDefined(index) ? value.actions_taken?.[index] : undefined}
                            error={isDefined(index) ? actionsError?.[organization.key] : undefined}
                            onChange={setActionValue}
                            actionOptions={actionOptions?.[organization.key]}
                            reportType={reportType}
                        />
                    );
                })}
                <FieldGroup
                    heading={strings.informationBulletinLabel}
                    description={strings.informationBulletinDescription}
                >
                    <RadioInput
                        name="bulletin"
                        ariaLabel={strings.informationBulletinLabel}
                        options={bulletinOptions}
                        keySelector={bulletinKeySelector}
                        labelSelector={stringValueSelector}
                        value={value.bulletin}
                        onChange={onValueChange}
                        error={getErrorString(error?.bulletin)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.actionsOthersEVTEPILabel}
                    description={strings.actionsOthersEVTEPIDescription}
                >
                    <TextArea
                        name="actions_others"
                        ariaLabel={strings.actionsOthersEVTEPILabel}
                        value={value.actions_others}
                        onChange={onValueChange}
                        error={getErrorString(error?.actions_others)}
                        placeholder={strings.othersActionsPlaceholder}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default ActionsFields;
