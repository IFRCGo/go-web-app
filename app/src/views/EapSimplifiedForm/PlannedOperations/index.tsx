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
import OperationsInput from './OperationsInput';

import i18n from './i18n.json';

type EapSector = components['schemas']['EapSectorEnumKey'];
type EapSectorOption = components['schemas']['EapSectorEnum'];

type PlannedOperationFormFields = NonNullable<PartialSimplifiedEapType['planned_operations']>[number];
type EapSectorApCodeOption = NonNullable<GoApiResponse<'/api/v2/eap/options/'>['sector_ap_codes']>;

function sectorKeySelector(option: EapSectorOption) {
    return option.key;
}

function operationSectorSelector(operation: PlannedOperationFormFields) {
    return operation.sector;
}

function createOperation(sector: EapSector) {
    return { sector } satisfies PlannedOperationFormFields;
}

interface Props {
    value: PartialSimplifiedEapType;
    error: Error<PartialSimplifiedEapType> | undefined;
    setFieldValue: (...entries: EntriesAsList<PartialSimplifiedEapType>) => void;
    sectorApCodeOption?: EapSectorApCodeOption;
}

function PlannedOperations(props: Props) {
    const {
        value,
        error: formError,
        setFieldValue,
        sectorApCodeOption,
    } = props;

    const error = getErrorObject(formError);
    const strings = useTranslation(i18n);
    const { eap_sector: eapSectorOptions } = useGlobalEnums();

    const eapSectorLabelMapping = listToMap(
        eapSectorOptions,
        ({ key }) => key,
        ({ value: label }) => label,
    );

    // NOTE: sector rows follow their checklist, so they are matched by index
    // and keyed by sector instead of a client_id
    const {
        setValue: setPlannedOperation,
        removeValue: removePlannedOperation,
    } = useFormArray<'planned_operations', PlannedOperationFormFields>(
        'planned_operations',
        setFieldValue,
    );
    const plannedOperationsError = getErrorObject(error?.planned_operations);

    const {
        selectedKeys: selectedSectors,
        pendingRemoval: pendingSectorRemoval,
        handleChecklistChange: handleSectorChecklistChange,
        handleRemovalCancel: handleSectorRemovalCancel,
        handleRemovalConfirm: handleSectorRemovalConfirm,
    } = useChecklistFormArray({
        value: value.planned_operations,
        keySelector: operationSectorSelector,
        createItem: createOperation,
        setValue: (getNewValue) => setFieldValue(getNewValue, 'planned_operations'),
        removeValue: removePlannedOperation,
    });

    return (
        <TabPage
            actions={(
                <GuidanceSeap
                    heading={strings.plannedSectionHeading}
                    content={(
                        <ListView layout="block">
                            <Heading>{strings.eapPlannedSectionHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.plannedSectionCriteriaIntroduction1}
                                </Text>
                                <Description>{strings.plannedSectionCriteriaComment11}</Description>
                                <Description>{strings.plannedSectionCriteriaComment12}</Description>
                                <Description>{strings.plannedSectionCriteriaComment13}</Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.plannedSectionCriteriaIntroduction2}
                                </Text>
                                <Description>{strings.plannedSectionCriteriaComment21}</Description>
                                <Description>{strings.plannedSectionCriteriaComment22}</Description>
                                <Description>{strings.plannedSectionCriteriaComment23}</Description>
                                <Description>{strings.plannedSectionCriteriaComment24}</Description>
                            </ListView>
                            <Heading>{strings.monitoringSectionCriteriaHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.plannedSectionCriteriaIntroduction3}
                                </Text>
                                <Description>{strings.plannedSectionCriteriaComment31}</Description>
                                <Description>{strings.plannedSectionCriteriaComment32}</Description>
                            </ListView>
                        </ListView>
                    )}
                />
            )}
        >
            <FormSection
                heading={strings.plannedOperationsTitle}
            >
                <FieldGroup
                    heading={strings.plannedOperationsTitle}
                    description={strings.plannedOperationsDescription}
                    info={<Description>{strings.plannedOperationsTooltipDescription}</Description>}
                    required
                    error={getErrorString(error?.planned_operations)}
                >
                    <Checklist
                        name={undefined}
                        ariaLabel={strings.plannedOperationsTitle}
                        options={eapSectorOptions}
                        keySelector={sectorKeySelector}
                        labelSelector={stringValueSelector}
                        value={selectedSectors}
                        onChange={handleSectorChecklistChange}
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    />
                </FieldGroup>
                {value.planned_operations?.map((operation, index) => (
                    <OperationsInput
                        key={operation.sector}
                        index={index}
                        value={operation}
                        onChange={setPlannedOperation}
                        onRemove={removePlannedOperation}
                        error={getErrorObject(plannedOperationsError?.[operation.sector])}
                        operationTitle={eapSectorLabelMapping?.[operation.sector]}
                        sectorApCodeOption={sectorApCodeOption}
                        leadTimeframeUnit={value.seap_lead_timeframe_unit}
                    />
                ))}
            </FormSection>
            {isDefined(pendingSectorRemoval) && (
                <ConfirmDialog
                    name={undefined}
                    message={strings.plannedOperationsSectorUnselectConfirmation}
                    onCancel={handleSectorRemovalCancel}
                    onConfirm={handleSectorRemovalConfirm}
                />
            )}
        </TabPage>
    );
}

export default PlannedOperations;
