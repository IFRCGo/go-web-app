import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Checkbox,
    DateInput,
    FieldGroup,
    FormSection,
    NumberInput,
    SelectInput,
    TabPage,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import Link from '#components/next/Link';
import RichTextArea from '#components/next/RichTextArea';
import { type GlobalEnums } from '#contexts/domain';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { type ReportType } from '#utils/constants';

import { type PartialFormValue } from '../common';

import i18n from './i18n.json';

type EpiSourceOption = NonNullable<GlobalEnums['api_episource_choices']>[number];

function epiSourceKeySelector(option: EpiSourceOption) {
    return option.key;
}

interface Props {
    error: Error<PartialFormValue> | undefined;
    onValueChange: (...entries: EntriesAsList<PartialFormValue>) => void;
    value: PartialFormValue;
    disabled?: boolean;
    reportType: ReportType;
}

function SituationFields(props: Props) {
    const {
        error: formError,
        onValueChange,
        value,
        reportType,
        disabled,
    } = props;

    const strings = useTranslation(i18n);

    const {
        api_episource_choices,
    } = useGlobalEnums();

    const error = getErrorObject(formError);

    const sectionHeading = strings.fieldReportFormNumericDetails;

    const overviewConsentLabel = resolveToComponent(
        strings.fieldReportOverviewConsentLabel,
        {
            fundamentalPrinciples: (
                <Link
                    href="https://www.ifrc.org/who-we-are/international-red-cross-and-red-crescent-movement/fundamental-principles"
                    variant="underline"
                    external
                >
                    {strings.fieldReportFundamentalPrinciplesLabel}
                </Link>
            ),
        },
    );

    if (reportType === 'COVID') {
        return (
            <TabPage>
                <FormSection
                    heading={sectionHeading}
                    description={strings.fieldsStep2HeaderDescription}
                >
                    <FieldGroup
                        withFullWidth
                        layoutOptions={{ numPreferredColumns: 3 }}
                    >
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPICasesLabel}
                            hint={strings.fieldsStep2SituationFieldsEPICasesDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_cases"
                            value={value.epi_cases}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_cases)}
                        />
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPIDeadLabel}
                            hint={strings.fieldsStep2SituationFieldsEPIDeadDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_num_dead"
                            value={value.epi_num_dead}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_num_dead)}
                        />
                        <NumberInput
                            label={strings.fieldReportCasesSince}
                            hint={strings.fieldsStep2SituationFieldsEPICasesSinceDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_cases_since_last_fr"
                            value={value.epi_cases_since_last_fr}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_cases_since_last_fr)}
                        />
                        <NumberInput
                            label={strings.fieldReportDeathsSince}
                            hint={strings.fieldsStep2SituationFieldsEPIDeathsSinceDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_deaths_since_last_fr"
                            value={value.epi_deaths_since_last_fr}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_deaths_since_last_fr)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2SourceOfFiguresLabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <SelectInput
                            name="epi_figures_source"
                            ariaLabel={strings.fieldsStep2SourceOfFiguresLabel}
                            value={value.epi_figures_source}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_figures_source)}
                            options={api_episource_choices}
                            keySelector={epiSourceKeySelector}
                            labelSelector={stringValueSelector}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2NotesLabel}
                        description={strings.fieldsStep2EPINotes}
                    >
                        <TextArea
                            name="epi_notes_since_last_fr"
                            ariaLabel={strings.fieldsStep2NotesLabel}
                            value={value.epi_notes_since_last_fr}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_notes_since_last_fr)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2SituationFieldsDateEPILabel}
                        description={strings.fieldsStep2SituationFieldsDateEPIDescription}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <DateInput
                            name="sit_fields_date"
                            ariaLabel={strings.fieldsStep2SituationFieldsDateEPILabel}
                            value={value.sit_fields_date}
                            onChange={onValueChange}
                            error={getErrorString(error?.sit_fields_date)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldReportFormSourceDetailsLabel}
                        description={strings.fieldReportFormSourceDetailsDescription}
                    >
                        <TextArea
                            name="other_sources"
                            ariaLabel={strings.fieldReportFormSourceDetailsLabel}
                            value={value.other_sources}
                            onChange={onValueChange}
                            error={getErrorString(error?.other_sources)}
                            placeholder={strings.fieldReportFormSourceDetailsEPIPlaceholder}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2DescriptionEPILabel}
                        description={strings.fieldsStep2DescriptionEPICOVDescription}
                    >
                        <TextArea
                            name="description"
                            ariaLabel={strings.fieldsStep2DescriptionEPILabel}
                            value={value.description}
                            onChange={onValueChange}
                            error={getErrorString(error?.description)}
                            placeholder={strings.fieldsStep2DescriptionCOVIDPlaceholder}
                        />
                    </FieldGroup>
                </FormSection>
            </TabPage>
        );
    }

    if (reportType === 'EPI') {
        return (
            <TabPage>
                <FormSection heading={sectionHeading}>
                    <FieldGroup layoutOptions={{ numPreferredColumns: 2 }}>
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPICasesLabel}
                            hint={strings.fieldsStep2SituationFieldsEPICasesDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_cases"
                            value={value.epi_cases}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_cases)}
                        />
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPISuspectedCasesLabel}
                            hint={strings.fieldsStep2SituationFieldsEPISuspectedCasesDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_suspected_cases"
                            value={value.epi_suspected_cases}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_suspected_cases)}
                        />
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPIProbableCasesLabel}
                            hint={strings.fieldsStep2SituationFieldsEPIProbableCasesDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_probable_cases"
                            value={value.epi_probable_cases}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_probable_cases)}
                        />
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPIConfirmedCasesLabel}
                            hint={strings.fieldsStep2SituationFieldsEPIConfirmedCasesDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_confirmed_cases"
                            value={value.epi_confirmed_cases}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_confirmed_cases)}
                        />
                        <NumberInput
                            label={strings.fieldsStep2SituationFieldsEPIDeadLabel}
                            hint={strings.fieldsStep2SituationFieldsEPIDeadDescription}
                            placeholder={strings.fieldsStep2SituationFieldsEstimation}
                            name="epi_num_dead"
                            value={value.epi_num_dead}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_num_dead)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2SourceOfFiguresLabel}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <SelectInput
                            name="epi_figures_source"
                            ariaLabel={strings.fieldsStep2SourceOfFiguresLabel}
                            value={value.epi_figures_source}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_figures_source)}
                            options={api_episource_choices}
                            keySelector={epiSourceKeySelector}
                            labelSelector={stringValueSelector}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2NotesLabel}
                        description={strings.fieldsStep2EPINotes}
                    >
                        <TextArea
                            name="epi_notes_since_last_fr"
                            ariaLabel={strings.fieldsStep2NotesLabel}
                            value={value.epi_notes_since_last_fr}
                            onChange={onValueChange}
                            error={getErrorString(error?.epi_notes_since_last_fr)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2SituationFieldsDateEPILabel}
                        description={strings.fieldsStep2SituationFieldsDateEPIDescription}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <DateInput
                            name="sit_fields_date"
                            ariaLabel={strings.fieldsStep2SituationFieldsDateEPILabel}
                            value={value.sit_fields_date}
                            onChange={onValueChange}
                            error={getErrorString(error?.sit_fields_date)}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldReportFormSourceDetailsLabel}
                        description={strings.fieldReportFormSourceDetailsDescription}
                    >
                        <TextArea
                            name="other_sources"
                            ariaLabel={strings.fieldReportFormSourceDetailsLabel}
                            value={value.other_sources}
                            onChange={onValueChange}
                            error={getErrorString(error?.other_sources)}
                            placeholder={strings.fieldReportFormSourceDetailsEPIPlaceholder}
                        />
                    </FieldGroup>
                    <FieldGroup
                        heading={strings.fieldsStep2DescriptionEPILabel}
                        description={strings.fieldsStep2DescriptionEPIDescription}
                    >
                        <TextArea
                            name="description"
                            ariaLabel={strings.fieldsStep2DescriptionEPILabel}
                            value={value.description}
                            onChange={onValueChange}
                            error={getErrorString(error?.description)}
                            placeholder={strings.fieldsStep2DescriptionEPIPlaceholder}
                        />
                    </FieldGroup>
                </FormSection>
            </TabPage>
        );
    }

    return (
        <TabPage>
            <FormSection heading={sectionHeading}>
                <FieldGroup
                    heading={strings.fieldsStep2SituationFieldsEVTInjuredLabel}
                    description={strings.fieldsStep2SituationFieldsEVTInjuredDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsRCRC}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="num_injured"
                        value={value.num_injured}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_injured)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsGov}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="gov_num_injured"
                        value={value.gov_num_injured}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_injured)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsOther}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="other_num_injured"
                        value={value.other_num_injured}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_injured)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldsStep2SituationFieldsEVTDeadLabel}
                    description={strings.fieldsStep2SituationFieldsEVTDeadDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsRCRC}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="num_dead"
                        value={value.num_dead}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_dead)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsGov}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="gov_num_dead"
                        value={value.gov_num_dead}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_dead)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsOther}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="other_num_dead"
                        value={value.other_num_dead}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_dead)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldsStep2SituationFieldsEVTMissingLabel}
                    description={strings.fieldsStep2SituationFieldsEVTMissingDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsRCRC}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="num_missing"
                        value={value.num_missing}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_missing)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsGov}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="gov_num_missing"
                        value={value.gov_num_missing}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_missing)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsOther}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="other_num_missing"
                        value={value.other_num_missing}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_missing)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldsStep2SituationFieldsEVTAffectedLabel}
                    description={strings.fieldsStep2SituationFieldsEVTAffectedDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsRCRC}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="num_affected"
                        value={value.num_affected}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_affected)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsGov}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="gov_num_affected"
                        value={value.gov_num_affected}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_affected)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsOther}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="other_num_affected"
                        value={value.other_num_affected}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_affected)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldsStep2SituationFieldsEVTDisplacedLabel}
                    description={strings.fieldsStep2SituationFieldsEVTDisplacedDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsRCRC}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="num_displaced"
                        value={value.num_displaced}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_displaced)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsGov}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="gov_num_displaced"
                        value={value.gov_num_displaced}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_displaced)}
                    />
                    <NumberInput
                        label={strings.fieldsStep2SituationFieldsOther}
                        placeholder={strings.fieldsStep2SituationFieldsEstimation}
                        name="other_num_displaced"
                        value={value.other_num_displaced}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_displaced)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldReportFormSourceDetailsLabel}
                    description={strings.fieldReportFormSourceDetailsDescription}
                >
                    <TextArea
                        name="other_sources"
                        ariaLabel={strings.fieldReportFormSourceDetailsLabel}
                        value={value.other_sources}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_sources)}
                        placeholder={strings.fieldReportFormSourceDetailsPlaceholder}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fieldsStep2DescriptionEVTLabel}
                    description={strings.fieldsStep2DescriptionEVTDescription}
                >
                    <Checkbox
                        label={overviewConsentLabel}
                        name="situationalOverviewConsented"
                        value={value.situationalOverviewConsented}
                        onChange={onValueChange}
                        error={getErrorString(error?.situationalOverviewConsented)}
                    />
                    <RichTextArea
                        name="description"
                        ariaLabel={strings.fieldsStep2DescriptionEVTLabel}
                        value={value.description}
                        onChange={onValueChange}
                        error={getErrorString(error?.description)}
                        disabled={disabled || !value.situationalOverviewConsented}
                        placeholder={strings.fieldsStep2DescriptionEVTPlaceholder}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default SituationFields;
