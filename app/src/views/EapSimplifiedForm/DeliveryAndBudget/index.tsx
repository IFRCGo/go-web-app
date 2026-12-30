import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Description,
    FieldGroup,
    FormSection,
    Heading,
    ListView,
    NumberInput,
    TabPage,
    Text,
    TextArea,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    type SetBaseValueArg,
} from '@togglecorp/toggle-form';

import GoSingleFileInput from '#components/next/domain/GoSingleFileInput';
import Link from '#components/next/Link';
import { useRequest } from '#utils/restRequest';

import { wordLimits } from '../common';
import GuidanceSeap from '../GuidanceSeap';
import { type PartialSimplifiedEapType } from '../schema';

import i18n from './i18n.json';

type BudgetFieldName = 'readiness_budget' | 'pre_positioning_budget' | 'early_action_budget';

interface Props {
    value: PartialSimplifiedEapType;
    setValue: (value: SetBaseValueArg<PartialSimplifiedEapType>) => void;
    setFieldValue: (...entries: EntriesAsList<PartialSimplifiedEapType>) => void;
    error: Error<PartialSimplifiedEapType> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    isRevision?: boolean;
}

function DeliveryAndBudget(props: Props) {
    const {
        value,
        setFieldValue,
        setValue,
        error: formError,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        isRevision,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(formError);

    const {
        pending: globalFilesLoading,
        response: globalFilesResponse,
    } = useRequest({
        url: '/api/v2/eap/global-files/{template_type}/',
        pathVariables: {
            template_type: 'budget_template',
        },
    });

    const setBudgetValue = useCallback(
        (budgetValue: number | undefined, name: BudgetFieldName) => {
            setValue((prevValue) => {
                const newBudgetValue = {
                    readiness_budget: prevValue.readiness_budget,
                    pre_positioning_budget: prevValue.pre_positioning_budget,
                    early_action_budget: prevValue.early_action_budget,
                    [name]: budgetValue,
                };

                return {
                    ...prevValue,
                    [name]: budgetValue,
                    total_budget: sumSafe([
                        newBudgetValue.readiness_budget,
                        newBudgetValue.pre_positioning_budget,
                        newBudgetValue.early_action_budget,
                    ]),
                };
            });
        },
        [setValue],
    );

    return (
        <TabPage
            actions={(
                <GuidanceSeap
                    heading={strings.deliverSectionHeading}
                    content={(
                        <ListView layout="block">
                            <Heading>{strings.nationalSocietySectionHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.deliverSectionCriteriaIntroduction1}
                                </Text>
                                <Description>{strings.deliverSectionCriteriaComment11}</Description>
                                <Description>{strings.deliverSectionCriteriaComment12}</Description>
                            </ListView>
                            <Heading>{strings.budgetHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.deliverSectionCriteriaIntroduction2}
                                </Text>
                                <Description>{strings.deliverSectionCriteriaComment21}</Description>
                                <Description>{strings.deliverSectionCriteriaComment22}</Description>
                                <Description>{strings.deliverSectionCriteriaComment23}</Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.deliverSectionCriteriaIntroduction3}
                                </Text>
                                <Description>{strings.deliverSectionCriteriaComment3}</Description>
                            </ListView>
                            <Heading>{strings.coordinationSectionCriteriaHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.deliverSectionCriteriaIntroduction4}
                                </Text>
                                <Description>{strings.deliverSectionCriteriaComment41}</Description>
                                <Description>{strings.deliverSectionCriteriaComment42}</Description>
                                <Description>{strings.deliverSectionCriteriaComment43}</Description>
                            </ListView>
                        </ListView>
                    )}
                />
            )}
        >
            <FormSection
                heading={strings.deliverHeading}
            >
                <FieldGroup
                    heading={strings.deliverEarlyActions}
                    description={strings.deliverEarlyActionsDescription}
                    info={<Description>{strings.deliverEarlyActionsTooltip}</Description>}
                    required
                >
                    <TextArea
                        name="early_action_capability"
                        label={strings.deliverDescription}
                        value={value?.early_action_capability}
                        onChange={setFieldValue}
                        error={getErrorString(error?.early_action_capability)}
                        maxWords={wordLimits.early_action_capability}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.deliverInvolved}
                    description={strings.deliverInvolvedDescription}
                    info={(
                        <ListView layout="block">
                            <Description>
                                {strings.deliverInvolvedTooltipDescriptionOne}
                            </Description>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.deliverInvolvedTooltipDescriptionTwo}
                                </Text>
                                <Description>
                                    {resolveToComponent(
                                        strings.deliverInvolvedTooltipDescriptionThree,
                                        {
                                            guideLink: (
                                                <Link href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EQn1ca51QIBCgok06lTQUFUBdmFAz3k28QkRMzbxMnRv1A?e=uBzYht">
                                                    {strings.guideLink}
                                                </Link>
                                            ),
                                        },
                                    )}
                                </Description>
                                <Description>
                                    {strings.deliverInvolvedTooltipDescriptionFour}
                                </Description>
                                <Description>
                                    <ul>
                                        <li>{strings.deliverInvolvedTooltip1}</li>
                                        <li>{strings.deliverInvolvedTooltip2}</li>
                                        <li>{strings.deliverInvolvedTooltip3}</li>
                                        <li>{strings.deliverInvolvedTooltip4}</li>
                                    </ul>
                                </Description>
                            </ListView>
                        </ListView>
                    )}
                    required
                >
                    <TextArea
                        name="rcrc_movement_involvement"
                        label={strings.deliverDescription}
                        value={value?.rcrc_movement_involvement}
                        onChange={setFieldValue}
                        error={getErrorString(error?.rcrc_movement_involvement)}
                        maxWords={wordLimits.rcrc_movement_involvement}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.budgetHeading}
                info={(
                    <ListView
                        layout="block"
                        spacing="xs"
                    >
                        <Description>
                            {resolveToComponent(
                                strings.deliverTotalBudgetTooltipDescription,
                                {
                                    hereLink: (
                                        <Link href="https://ifrcorg.sharepoint.com/:x:/s/IFRCSharing/EYPXxZjKUdNJrifrpPBDAEgB0gWWyzb5SayqJqU56HvEnQ?e=GAiaFP">
                                            {strings.hereLink}
                                        </Link>
                                    ),
                                },
                            )}
                        </Description>
                        <Description>
                            <ul>
                                <li>{strings.deliverTotalBudgetTooltipListOne}</li>
                                <li>{strings.deliverTotalBudgetTooltipListTwo}</li>
                                <li>{strings.deliverTotalBudgetTooltipListThree}</li>
                                <li>{strings.deliverTotalBudgetTooltipListFour}</li>
                                <li>{strings.deliverTotalBudgetTooltipListFive}</li>
                                <li>{strings.deliverTotalBudgetTooltipListSix}</li>
                                <li>{strings.deliverTotalBudgetTooltipListSeven}</li>
                                <li>{strings.deliverTotalBudgetTooltipListEight}</li>
                                <li>{strings.deliverTotalBudgetTooltipListNine}</li>
                            </ul>
                        </Description>
                    </ListView>
                )}
            >
                <FieldGroup
                    heading={strings.deliverTotalBudget}
                    description={strings.deliverTotalBudgetDescription}
                    info={<Description>{strings.deliverTotalBudgetTooltip}</Description>}
                    required
                    error={getErrorString(error?.total_budget)}
                >
                    <DataDisplay
                        label={strings.totalBudgetLabel}
                        valueType="number"
                        value={value?.total_budget}
                        formatOptions={{ suffix: ' CHF' }}
                        surface="contrast"
                    />
                    <ListView
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    >
                        <NumberInput
                            name="readiness_budget"
                            label={strings.deliverReadinessLabel}
                            value={value?.readiness_budget}
                            onChange={setBudgetValue}
                            error={getErrorString(error?.readiness_budget)}
                            required
                        />
                        <NumberInput
                            name="pre_positioning_budget"
                            label={strings.deliverPrepositioning}
                            value={value?.pre_positioning_budget}
                            onChange={setBudgetValue}
                            error={getErrorString(error?.pre_positioning_budget)}
                            required
                        />
                        <NumberInput
                            name="early_action_budget"
                            label={strings.earlyAction}
                            value={value?.early_action_budget}
                            onChange={setBudgetValue}
                            error={getErrorString(error?.early_action_budget)}
                            required
                        />
                    </ListView>
                </FieldGroup>
                <FieldGroup
                    heading={strings.deliverBudgetDetails}
                    description={(
                        <>
                            <Description>{strings.deliverBudgetDetailsDescription}</Description>
                            <Link
                                href={globalFilesResponse?.url}
                                variant="underline"
                                external
                                disabled={globalFilesLoading || !globalFilesResponse?.url}
                            >
                                {strings.downloadBudgetTemplate}
                            </Link>
                        </>
                    )}
                    required
                >
                    <GoSingleFileInput
                        name="budget_file"
                        url="/api/v2/eap-file/"
                        accept=".pdf, .docx, .pptx, .xlsx, .xlsm"
                        value={value?.budget_file}
                        onChange={setFieldValue}
                        error={getErrorString(error?.budget_file)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                    >
                        {strings.upload}
                    </GoSingleFileInput>
                </FieldGroup>
                {isRevision && (
                    <FieldGroup
                        heading={strings.updatedChecklistTitle}
                        description={strings.updatedChecklistDescription}
                        required
                    >
                        <GoSingleFileInput
                            name="updated_checklist_file"
                            url="/api/v2/eap-file/"
                            accept=".pdf, .docx, .pptx, .xlsx, .xlsm"
                            value={value?.updated_checklist_file}
                            onChange={setFieldValue}
                            error={getErrorString(error?.updated_checklist_file)}
                            fileIdToUrlMap={fileIdToUrlMap}
                            setFileIdToUrlMap={setFileIdToUrlMap}
                        >
                            {strings.upload}
                        </GoSingleFileInput>
                    </FieldGroup>
                )}
            </FormSection>
        </TabPage>
    );
}

export default DeliveryAndBudget;
