import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    FormSection,
    NumberInput,
    TabPage,
    TextArea,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type PartialFormValue } from '../common';

import i18n from './i18n.json';

interface Props {
    error: Error<PartialFormValue> | undefined;
    onValueChange: (...entries: EntriesAsList<PartialFormValue>) => void;
    value: PartialFormValue;
}

function RiskAnalysisFields(props: Props) {
    const {
        error: formError,
        onValueChange,
        value,
    } = props;

    const strings = useTranslation(i18n);

    const error = getErrorObject(formError);

    return (
        <TabPage>
            <FormSection heading={strings.fieldReportNumericDetails}>
                <FieldGroup
                    heading={strings.situationFieldsEWPotentiallyAffectedLabel}
                    description={strings.situationFieldsEWPotentiallyAffectedDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.situationFieldsRCRC}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="num_potentially_affected"
                        value={value.num_potentially_affected}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_potentially_affected)}
                    />
                    <NumberInput
                        label={strings.situationFieldsGov}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="gov_num_potentially_affected"
                        value={value.gov_num_potentially_affected}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_potentially_affected)}
                    />
                    <NumberInput
                        label={strings.situationFieldsOther}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="other_num_potentially_affected"
                        value={value.other_num_potentially_affected}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_potentially_affected)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.situationFieldsEWHighestRiskLabel}
                    description={strings.situationFieldsEWHighestRiskDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <NumberInput
                        label={strings.situationFieldsRCRC}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="num_highest_risk"
                        value={value.num_highest_risk}
                        onChange={onValueChange}
                        error={getErrorString(error?.num_highest_risk)}
                    />
                    <NumberInput
                        label={strings.situationFieldsGov}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="gov_num_highest_risk"
                        value={value.gov_num_highest_risk}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_num_highest_risk)}
                    />
                    <NumberInput
                        label={strings.situationFieldsOther}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="other_num_highest_risk"
                        value={value.other_num_highest_risk}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_num_highest_risk)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.situationFieldsEWAffectedPopCenteredLabel}
                    description={strings.situationFieldsEWAffectedPopCenteredDescription}
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <TextInput
                        label={strings.situationFieldsRCRC}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="affected_pop_centres"
                        value={value.affected_pop_centres}
                        onChange={onValueChange}
                        error={getErrorString(error?.affected_pop_centres)}
                    />
                    <TextInput
                        label={strings.situationFieldsGov}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="gov_affected_pop_centres"
                        value={value.gov_affected_pop_centres}
                        onChange={onValueChange}
                        error={getErrorString(error?.gov_affected_pop_centres)}
                    />
                    <TextInput
                        label={strings.situationFieldsOther}
                        placeholder={strings.riskAnalysisEstimationPlaceholder}
                        name="other_affected_pop_centres"
                        value={value.other_affected_pop_centres}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_affected_pop_centres)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.sourceDetailsLabel}
                    description={strings.sourceDetailsDescription}
                >
                    <TextArea
                        name="other_sources"
                        ariaLabel={strings.sourceDetailsLabel}
                        value={value.other_sources}
                        onChange={onValueChange}
                        error={getErrorString(error?.other_sources)}
                        placeholder={strings.sourceDetailsPlaceholder}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.descriptionEWLabel}
                    description={strings.descriptionEWDescription}
                >
                    <TextArea
                        name="description"
                        ariaLabel={strings.descriptionEWLabel}
                        value={value.description}
                        onChange={onValueChange}
                        error={getErrorString(error?.description)}
                        placeholder={strings.descriptionEWPlaceholder}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default RiskAnalysisFields;
