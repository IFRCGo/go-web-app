import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Checklist,
    ConfirmDialog,
    Description,
    FieldGroup,
    FormSection,
    Heading,
    ListView,
    TabPage,
    Text,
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

import { type components } from '#generated/types';
import useChecklistFormArray from '#hooks/domain/useChecklistFormArray';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { type GoApiResponse } from '#utils/restRequest';

import GuidanceSeap from '../GuidanceSeap';
import { type PartialSimplifiedEapType } from '../schema';
import ApproachesInput from './ApproachesInput';

import i18n from './i18n.json';

type EapApproach = components['schemas']['EapApproachEnumKey'];
type EapApproachOption = components['schemas']['EapApproachEnum'];

type EnablingApproachesFormFields = NonNullable<PartialSimplifiedEapType['enabling_approaches']>[number];
type EapApproachApCodeOption = NonNullable<GoApiResponse<'/api/v2/eap/options/'>['approach_ap_codes']>;

function approachesKeySelector(option: EapApproachOption) {
    return option.key;
}

function approachSelector(approach: EnablingApproachesFormFields) {
    return approach.approach;
}

function createApproach(approach: EapApproach) {
    return { approach } satisfies EnablingApproachesFormFields;
}

interface Props {
    value: PartialSimplifiedEapType;
    error: Error<PartialSimplifiedEapType> | undefined;
    setFieldValue: (...entries: EntriesAsList<PartialSimplifiedEapType>) => void;
    approachApCodeOption?: EapApproachApCodeOption;
}

function EnablingApproaches(props: Props) {
    const {
        value,
        error: formError,
        setFieldValue,
        approachApCodeOption,
    } = props;

    const error = getErrorObject(formError);
    const strings = useTranslation(i18n);

    const { eap_approach: eapApproachOptions } = useGlobalEnums();

    const eapApproachLabelMapping = listToMap(
        eapApproachOptions,
        ({ key }) => key,
        ({ value: label }) => label,
    );

    // NOTE: approach rows follow their checklist, so they are matched by
    // index and keyed by approach instead of a client_id
    const {
        setValue: setEnablingApproach,
        removeValue: removeEnablingApproach,
    } = useFormArray<'enabling_approaches', EnablingApproachesFormFields>(
        'enabling_approaches',
        setFieldValue,
    );
    const enablingApproachesError = getErrorObject(error?.enabling_approaches);

    const {
        selectedKeys: selectedApproaches,
        pendingRemoval: pendingApproachRemoval,
        handleChecklistChange: handleApproachChecklistChange,
        handleRemovalCancel: handleApproachRemovalCancel,
        handleRemovalConfirm: handleApproachRemovalConfirm,
    } = useChecklistFormArray({
        value: value.enabling_approaches,
        keySelector: approachSelector,
        createItem: createApproach,
        setValue: (getNewValue) => setFieldValue(getNewValue, 'enabling_approaches'),
        removeValue: removeEnablingApproach,
    });

    return (
        <TabPage
            actions={(
                <GuidanceSeap
                    heading={strings.enablingSectionHeading}
                    content={(
                        <ListView layout="block">
                            <Heading>{strings.eapEnablingSectionHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.enablingSectionCriteriaIntroduction1}
                                </Text>
                                <Description>
                                    {strings.enablingSectionCriteriaComment11}
                                </Description>
                                <Description>
                                    {strings.enablingSectionCriteriaComment12}
                                </Description>
                                <Description>
                                    {strings.enablingSectionCriteriaComment13}
                                </Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.enablingSectionCriteriaIntroduction2}
                                </Text>
                                <Description>
                                    {strings.enablingSectionCriteriaComment21}
                                </Description>
                                <Description>
                                    {strings.enablingSectionCriteriaComment22}
                                </Description>
                                <Description>
                                    {strings.enablingSectionCriteriaComment23}
                                </Description>
                                <Description>
                                    {strings.enablingSectionCriteriaComment24}
                                </Description>
                            </ListView>
                            <Heading>{strings.enablingMonitoringSectionCriteriaHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.enablingSectionCriteriaIntroduction3}
                                </Text>
                                <Description>
                                    {strings.enablingSectionCriteriaComment31}
                                </Description>
                                <Description>
                                    {strings.enablingSectionCriteriaComment32}
                                </Description>
                            </ListView>
                        </ListView>
                    )}
                />
            )}
        >
            <FormSection
                heading={strings.enablingApproachesTitle}
            >
                <FieldGroup
                    heading={strings.enablingApproachesTitle}
                    description={strings.enablingApproachesDescription}
                    info={<Description>{strings.enablingApproachesTooltip}</Description>}
                    required
                    error={getErrorString(error?.enabling_approaches)}
                >
                    <Checklist
                        name={undefined}
                        ariaLabel={strings.enablingApproachesTitle}
                        options={eapApproachOptions}
                        keySelector={approachesKeySelector}
                        labelSelector={stringValueSelector}
                        value={selectedApproaches}
                        onChange={handleApproachChecklistChange}
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    />
                </FieldGroup>
                {value.enabling_approaches?.map((approach, index) => (
                    <ApproachesInput
                        key={approach.approach}
                        index={index}
                        value={approach}
                        onChange={setEnablingApproach}
                        onRemove={removeEnablingApproach}
                        error={getErrorObject(enablingApproachesError?.[approach.approach])}
                        approachTitle={eapApproachLabelMapping?.[approach.approach]}
                        approachApCodeOption={approachApCodeOption}
                        leadTimeframeUnit={value.seap_lead_timeframe_unit}
                    />
                ))}
            </FormSection>
            {isDefined(pendingApproachRemoval) && (
                <ConfirmDialog
                    name={undefined}
                    message={strings.enablingApproachUnselectConfirmation}
                    onCancel={handleApproachRemovalCancel}
                    onConfirm={handleApproachRemovalConfirm}
                />
            )}
        </TabPage>
    );
}

export default EnablingApproaches;
