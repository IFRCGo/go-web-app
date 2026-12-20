import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    FormSection,
    NumberInput,
    RadioInput,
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

import { type PartialFormValue } from '../common';
import ActionInput, { type ActionValue } from './ActionInput';

import i18n from './i18n.json';

type BulletinOption = NonNullable<GlobalEnums['api_field_report_bulletin']>[number];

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
    actionOptions: Record<
        OrganizationType,
        { id: number; name?: string | null, category?: CategoryType }[]
    > | undefined;
    error: Error<PartialFormValue> | undefined;
    onValueChange: (...entries: EntriesAsList<PartialFormValue>) => void;
    value: PartialFormValue;
}

function EarlyActionFields(props: Props) {
    const strings = useTranslation(i18n);
    const {
        error: formError,
        onValueChange,
        value,
        actionOptions,
        reportType,
    } = props;

    const error = getErrorObject(formError);

    const {
        api_field_report_bulletin: bulletinOptions,
    } = useGlobalEnums();

    const organizations: OrganizationOption[] = [
        {
            key: 'NTLS',
            title: strings.fieldsStep3CheckboxSectionsNSActionsEWLabel,
            description: strings.fieldsStep3CheckboxSectionsNSActionsEWDescription,
        },
        {
            key: 'FDRN',
            title: strings.fieldsStep3CheckboxSectionsFederationActionsEWLabel,
            description: strings.fieldsStep3CheckboxSectionsFederationActionsEWDescription,
        },
        {
            key: 'PNS',
            title: strings.fieldsStep3CheckboxSectionsPNSActionsEWLabel,
            description: strings.fieldsStep3CheckboxSectionsPNSActionsEWDescription,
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

    return (
        <TabPage>
            <FormSection heading={strings.fieldReportFormActionTakenTitle}>
                <FieldGroup
                    withFullWidth
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        label={strings.fieldsStep3Section1FieldsAssistedGovEWLabel}
                        name="gov_num_assisted"
                        value={value.gov_num_assisted}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_assisted)}
                    />
                    <NumberInput
                        label={strings.fieldsStep3Section1FieldsAssistedRCRCEWLabel}
                        name="num_assisted"
                        value={value.num_assisted}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_assisted)}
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
                    heading={strings.fieldReportFormInformationBulletinLabel}
                    description={strings.fieldReportFormInformationBulletinDescription}
                >
                    <RadioInput
                        name="bulletin"
                        ariaLabel={strings.fieldReportFormInformationBulletinLabel}
                        options={bulletinOptions}
                        keySelector={bulletinKeySelector}
                        labelSelector={stringValueSelector}
                        value={value.bulletin}
                        onChange={onValueChange}
                        error={getErrorString(error?.bulletin)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldsStep3ActionsOthersEVTEPILabel}
                    description={strings.fieldsStep3ActionsOthersEVTEPIDescription}
                >
                    <TextArea
                        name="actions_others"
                        ariaLabel={strings.fieldsStep3ActionsOthersEVTEPILabel}
                        value={value.actions_others}
                        onChange={onValueChange}
                        error={getErrorString(error?.actions_others)}
                        placeholder={strings.fieldReportFormOthersActionsPlaceholder}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default EarlyActionFields;
