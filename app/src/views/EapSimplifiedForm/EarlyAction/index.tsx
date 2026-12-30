import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    FieldGroup,
    FormSection,
    Heading,
    ListView,
    NumberInput,
    SelectInput,
    TabPage,
    Text,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import Admin1MultiSelectWithDescriptionInput from '#components/next/domain/Admin1MultiSelectWithDescriptionInput';
import Admin2Input from '#components/next/domain/Admin2Input';
import Link from '#components/next/Link';
import useCountryHasAdmin2 from '#hooks/domain/useCountryHasAdmin2';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { TIMEFRAME_YEAR } from '#utils/constants';
import { type GoApiResponse } from '#utils/restRequest';

import { wordLimits } from '../common';
import GuidanceSeap from '../GuidanceSeap';
import { type PartialSimplifiedEapType } from '../schema';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;

type TimeframeOption = NonNullable<GlobalEnumsResponse['eap_timeframe']>[number];

function timeframeKeySelector(option: TimeframeOption) {
    return option.key;
}

interface Props {
    value: NonNullable<PartialSimplifiedEapType>;
    setFieldValue: (...entries: EntriesAsList<PartialSimplifiedEapType>) => void;
    error: Error<PartialSimplifiedEapType> | undefined;
    eapRegistrationDetail?: GoApiResponse<'/api/v2/eap-registration/{id}/'>;
}

function EarlyAction(props: Props) {
    const {
        value,
        setFieldValue,
        error: formError,
        eapRegistrationDetail,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(formError);

    const {
        eap_timeframe,
    } = useGlobalEnums();

    const eapTimeframeOption = useMemo(
        () => eap_timeframe?.filter(
            (item) => item.key !== TIMEFRAME_YEAR,
        ),
        [eap_timeframe],
    );

    const countryId = eapRegistrationDetail?.country;
    const { hasAdmin2 } = useCountryHasAdmin2(countryId);
    const showAdmin2 = (value?.admin2?.length ?? 0) > 0 || hasAdmin2 === true;
    const showAdmin1 = (value?.districts?.length ?? 0) > 0 || !showAdmin2;

    // NOTE: the early action activities are timed in the lead time unit, so
    // a new unit clears the activity times set in another one
    const handleLeadTimeframeUnitChange = useCallback(
        (newValue: TimeframeOption['key'] | undefined) => {
            setFieldValue(newValue, 'seap_lead_timeframe_unit');

            setFieldValue(
                (oldValue: PartialSimplifiedEapType['planned_operations']) => (
                    oldValue?.map((operation) => ({
                        ...operation,
                        early_action_activities: operation.early_action_activities?.map(
                            (activity) => (
                                activity.timeframe === newValue
                                    ? activity
                                    : {
                                        ...activity,
                                        timeframe: newValue,
                                        time_value: undefined,
                                    }
                            ),
                        ),
                    }))
                ),
                'planned_operations',
            );

            setFieldValue(
                (oldValue: PartialSimplifiedEapType['enabling_approaches']) => (
                    oldValue?.map((approach) => ({
                        ...approach,
                        early_action_activities: approach.early_action_activities?.map(
                            (activity) => (
                                activity.timeframe === newValue
                                    ? activity
                                    : {
                                        ...activity,
                                        timeframe: newValue,
                                        time_value: undefined,
                                    }
                            ),
                        ),
                    }))
                ),
                'enabling_approaches',
            );
        },
        [setFieldValue],
    );

    return (
        <TabPage
            actions={(
                <GuidanceSeap
                    heading={strings.earlySectionHeading}
                    content={(
                        <ListView layout="block">
                            <Heading>{strings.triggerModelSectionHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.earlySectionCriteriaIntroduction1}
                                </Text>
                                <Description>{strings.earlySectionCriteriaComment11}</Description>
                                <Description>{strings.earlySectionCriteriaComment12}</Description>
                                <Description>{strings.earlySectionCriteriaComment13}</Description>
                                <Description>{strings.earlySectionCriteriaComment14}</Description>
                                <Description>{strings.earlySectionCriteriaComment15}</Description>
                            </ListView>
                            <Heading>{strings.eapActivationSectionCriteriaHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.earlySectionCriteriaIntroduction2}
                                </Text>
                                <Description>{strings.earlySectionCriteriaComment21}</Description>
                                <Description>{strings.earlySectionCriteriaComment22}</Description>
                                <Description>{strings.earlySectionCriteriaComment23}</Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.earlySectionCriteriaIntroduction3}
                                </Text>
                                <Description>{strings.earlySectionCriteriaComment31}</Description>
                                <Description>{strings.earlySectionCriteriaComment32}</Description>
                                <Description>{strings.earlySectionCriteriaComment33}</Description>
                                <Description>{strings.earlySectionCriteriaComment34}</Description>
                            </ListView>
                        </ListView>
                    )}
                />
            )}
        >
            <FormSection
                heading={strings.actionHeading}
            >
                <FieldGroup
                    heading={strings.intervention}
                    description={strings.interventionDescription}
                    info={(
                        <ListView
                            layout="block"
                            spacing="xs"
                        >
                            <Description>{strings.interventionTooltipDescription}</Description>
                            <Description>
                                <ul>
                                    <li>{strings.interventionTooltipDescription1}</li>
                                    <li>{strings.interventionTooltipDescription2}</li>
                                    <li>{strings.interventionTooltipDescription3}</li>
                                </ul>
                            </Description>
                        </ListView>
                    )}
                    required
                >
                    <TextArea
                        name="overall_objective_intervention"
                        label={strings.actionDescription}
                        value={value?.overall_objective_intervention}
                        onChange={setFieldValue}
                        error={getErrorString(error?.overall_objective_intervention)}
                        maxWords={wordLimits.overall_objective_intervention}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.geographicalRiskArea}
                    description={strings.geographicalRiskAreaDescription}
                    info={(
                        <Description>
                            {resolveToComponent(
                                strings.geographicalRiskAreaTooltip,
                                {
                                    practitionersManualLink: (
                                        <Link href="https://manual.forecast-based-financing.org/en/chapter/set-the-trigger/">
                                            {strings.practitionersManualLink}
                                        </Link>
                                    ),
                                },
                            )}
                        </Description>
                    )}
                    required
                >
                    {isDefined(countryId) && showAdmin2 && (
                        <Admin2Input
                            name="admin2"
                            value={value?.admin2}
                            onChange={setFieldValue}
                            countryId={countryId}
                            error={getErrorString(error?.admin2)}
                        />
                    )}
                    {isDefined(countryId) && showAdmin1 && (
                        <Admin1MultiSelectWithDescriptionInput
                            name="districts"
                            value={value?.districts}
                            onChange={setFieldValue}
                            countryId={countryId}
                            error={getErrorObject(error?.districts)}
                            maxWords={wordLimits.districts}
                        />
                    )}
                    <TextArea
                        name="potential_geographical_high_risk_areas"
                        label={strings.actionDescription}
                        value={value?.potential_geographical_high_risk_areas}
                        onChange={setFieldValue}
                        error={getErrorString(error?.potential_geographical_high_risk_areas)}
                        maxWords={wordLimits.potential_geographical_high_risk_areas}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.actionPeopleTargeted}
                    description={strings.actionPeopleTargetedDescription}
                    info={<Description>{strings.actionPeopleTargetedTooltip}</Description>}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="total_people_targeted"
                        ariaLabel={strings.actionPeopleTargeted}
                        value={value?.total_people_targeted}
                        onChange={setFieldValue}
                        error={getErrorString(error?.total_people_targeted)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.actionOperation}
                    description={strings.actionOperationDescription}
                    info={(
                        <ListView layout="block">
                            <Description>{strings.actionOperationTooltip}</Description>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">{strings.actionCriteria}</Text>
                                <Description>{strings.actionCriteriaTooltip}</Description>
                            </ListView>
                        </ListView>
                    )}
                    required
                >
                    <TextArea
                        name="assisted_through_operation"
                        label={strings.actionDescription}
                        value={value?.assisted_through_operation}
                        onChange={setFieldValue}
                        error={getErrorString(error?.assisted_through_operation)}
                        maxWords={wordLimits.assisted_through_operation}
                    />
                    <TextArea
                        name="selection_criteria"
                        label={strings.actionCriteria}
                        value={value?.selection_criteria}
                        onChange={setFieldValue}
                        error={getErrorString(error?.selection_criteria)}
                        maxWords={wordLimits.selection_criteria}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.actionsStatement}
                    description={strings.actionsStatementDescription}
                    info={(
                        <ListView layout="block">
                            <Description>
                                {strings.actionsStatementTooltipDescriptionOne}
                            </Description>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.actionsStatementTooltipDescriptionTwo}
                                </Text>
                                <Description>
                                    {strings.actionsStatementTooltipDescriptionThree}
                                </Description>
                                <Description>
                                    <ul>
                                        <li>{strings.actionsStatementTooltipListOne}</li>
                                        <li>{strings.actionsStatementTooltipListTwo}</li>
                                        <li>{strings.actionsStatementTooltipListThree}</li>
                                        <li>{strings.actionsStatementTooltipListFour}</li>
                                    </ul>
                                </Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.actionsStatementTooltipDescriptionFour}
                                </Text>
                                <Description>
                                    {strings.actionsStatementTooltipDescriptionFive}
                                </Description>
                                <Description>
                                    {strings.actionsStatementTooltipDescriptionSix}
                                </Description>
                                <Description>
                                    {resolveToComponent(
                                        strings.actionsStatementTooltipDescriptionSeven,
                                        {
                                            triggerDatabaseLink: (
                                                <Link href="https://www.anticipation-hub.org/experience/triggers/trigger-database/trigger-list">
                                                    {strings.triggerDatabaseLink}
                                                </Link>
                                            ),
                                        },
                                    )}
                                </Description>
                            </ListView>
                        </ListView>
                    )}
                    required
                >
                    <TextArea
                        name="trigger_statement"
                        label={strings.actionDescription}
                        value={value?.trigger_statement}
                        onChange={setFieldValue}
                        error={getErrorString(error?.trigger_statement)}
                        maxWords={wordLimits.trigger_statement}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.actionsLeadTime}
                    description={strings.actionsLeadTimeDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="seap_lead_time"
                        label={strings.actionValue}
                        value={value?.seap_lead_time}
                        onChange={setFieldValue}
                        error={getErrorString(error?.seap_lead_time)}
                    />
                    <SelectInput
                        name="seap_lead_timeframe_unit"
                        label={strings.operationTimeFrame}
                        value={value.seap_lead_timeframe_unit}
                        onChange={handleLeadTimeframeUnitChange}
                        options={eapTimeframeOption}
                        keySelector={timeframeKeySelector}
                        labelSelector={stringValueSelector}
                        error={getErrorString(error?.seap_lead_timeframe_unit)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.actionsOperational}
                    description={strings.actionsOperationalDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="activation_timeframe"
                        label={strings.actionValue}
                        value={value?.activation_timeframe}
                        onChange={setFieldValue}
                        error={getErrorString(error?.activation_timeframe)}
                    />
                    <SelectInput
                        name="activation_timeframe_unit"
                        label={strings.operationTimeFrame}
                        value={value.activation_timeframe_unit}
                        onChange={setFieldValue}
                        options={eapTimeframeOption}
                        keySelector={timeframeKeySelector}
                        labelSelector={stringValueSelector}
                        error={getErrorString(error?.activation_timeframe_unit)}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.justification}
                    description={strings.justificationDescription}
                    info={(
                        <ListView layout="block">
                            <Description>{strings.justificationTooltipDescriptionOne}</Description>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.justificationTooltipDescriptionTwo}
                                </Text>
                                <Description>
                                    {strings.justificationTooltipDescriptionThree}
                                </Description>
                            </ListView>
                        </ListView>
                    )}
                    required
                >
                    <TextArea
                        name="trigger_threshold_justification"
                        label={strings.actionDescription}
                        value={value?.trigger_threshold_justification}
                        onChange={setFieldValue}
                        error={getErrorString(error?.trigger_threshold_justification)}
                        maxWords={wordLimits.trigger_threshold_justification}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.fullEap}
                    description={strings.fullEapDescription}
                >
                    <TextArea
                        name="next_step_towards_full_eap"
                        label={strings.actionDescription}
                        value={value?.next_step_towards_full_eap}
                        onChange={setFieldValue}
                        error={getErrorString(error?.next_step_towards_full_eap)}
                        maxWords={wordLimits.next_step_towards_full_eap}
                    />
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default EarlyAction;
