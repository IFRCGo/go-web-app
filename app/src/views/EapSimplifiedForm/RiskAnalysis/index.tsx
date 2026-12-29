import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    FieldGroup,
    FormSection,
    Heading,
    ListView,
    RepeatableList,
    TabPage,
    Text,
    TextArea,
    useRepeatableList,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import MultiFileObjectInput from '#components/next/domain/MultiFileObjectInput';
import Link from '#components/next/Link';
import { EAP_ACCEPTED_FILE_FORMATS } from '#utils/constants';

import { wordLimits } from '../common';
import GuidanceSeap from '../GuidanceSeap';
import { type PartialSimplifiedEapType } from '../schema';
import EarlyActionInput from './EarlyActionInput';
import PotentialRiskInput from './PotentialRiskInput';

import i18n from './i18n.json';

interface Props {
    value: PartialSimplifiedEapType;
    setFieldValue: (...entries: EntriesAsList<PartialSimplifiedEapType>) => void;
    error: Error<PartialSimplifiedEapType> | undefined;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
}

function RiskAnalysis(props: Props) {
    const {
        value,
        setFieldValue,
        error: formError,
        fileIdToUrlMap,
        setFileIdToUrlMap,
    } = props;

    const error = getErrorObject(formError);
    const strings = useTranslation(i18n);

    const potentialRisks = useRepeatableList(
        'potential_risks',
        value.potential_risks,
        setFieldValue,
    );
    const potentialRisksError = getErrorObject(error?.potential_risks);

    const earlyActions = useRepeatableList(
        'early_actions',
        value.early_actions,
        setFieldValue,
    );
    const earlyActionsError = getErrorObject(error?.early_actions);

    return (
        <TabPage
            actions={(
                <GuidanceSeap
                    heading={strings.riskSectionHeading}
                    content={(
                        <ListView layout="block">
                            <Heading>{strings.riskHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.riskSectionCriteriaIntroduction1}
                                </Text>
                                <Description>{strings.riskSectionCriteriaComment11}</Description>
                                <Description>{strings.riskSectionCriteriaComment12}</Description>
                                <Description>{strings.riskSectionCriteriaComment13}</Description>
                                <Description>{strings.riskSectionCriteriaComment14}</Description>
                                <Description>{strings.riskSectionCriteriaComment15}</Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.riskSectionCriteriaIntroduction2}
                                </Text>
                                <Description>{strings.riskSectionCriteriaComment2}</Description>
                            </ListView>
                            <Heading>{strings.earlyActionSectionCriteriaHeading}</Heading>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.riskSectionCriteriaIntroduction3}
                                </Text>
                                <Description>{strings.riskSectionCriteriaComment31}</Description>
                                <Description>{strings.riskSectionCriteriaComment32}</Description>
                                <Description>{strings.riskSectionCriteriaComment33}</Description>
                                <Description>
                                    {resolveToComponent(
                                        strings.riskSectionCriteriaComment34,
                                        {
                                            guidanceAnnexLink: (
                                                <Link href="https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgB7J6fjDPlsQ6iwh7ej1SpUAa0DvvOAimzrIlOx2DqpprA?e=w4OELM">
                                                    {strings.guidanceAnnexLinkLabel}
                                                </Link>
                                            ),
                                        },
                                    )}
                                </Description>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Text variant="strong">
                                    {strings.riskSectionCriteriaIntroduction4}
                                </Text>
                                <Description>{strings.riskSectionCriteriaComment4}</Description>
                                <Description>
                                    {resolveToComponent(
                                        strings.riskSectionCriteriaComment5,
                                        {
                                            migrationStrategyLink: (
                                                <Link href="https://www.ifrc.org/document/migration-strategy-international-red-cross-and-red-crescent-movement-2024-2030">
                                                    {strings.migrationStrategyLinkLabel}
                                                </Link>
                                            ),
                                        },
                                    )}
                                </Description>
                            </ListView>
                        </ListView>
                    )}
                />
            )}
        >
            <FormSection
                heading={strings.riskHeading}
            >
                <FieldGroup
                    heading={strings.historicalImpact}
                    description={strings.riskDescription}
                    info={(
                        <Description>
                            {resolveToComponent(
                                strings.riskTooltipDescription,
                                {
                                    drefOperationsLink: (
                                        <Link href="https://www.ifrc.org/appeals">
                                            {strings.drefOperationsLink}
                                        </Link>
                                    ),
                                    goPlatformLink: (
                                        // NOTE: the same origin in production, which
                                        // would open in this tab and leave the form
                                        <Link
                                            href="https://go.ifrc.org/"
                                            external
                                        >
                                            {strings.goPlatformLink}
                                        </Link>
                                    ),
                                    reliefwebLink: (
                                        <Link href="https://reliefweb.int/countries">
                                            {strings.reliefwebLink}
                                        </Link>
                                    ),
                                    desinventarLink: (
                                        <Link href="https://www.desinventar.net/DesInventar/index.jsp">
                                            {strings.desinventarLink}
                                        </Link>
                                    ),
                                    eMdATLink: (
                                        <Link href="https://public.emdat.be/">
                                            {strings.eMdATLink}
                                        </Link>
                                    ),
                                    idmcLink: (
                                        <Link href="https://www.internal-displacement.org/">
                                            {strings.idmcLink}
                                        </Link>
                                    ),
                                },
                            )}
                        </Description>
                    )}
                    required
                >
                    <TextArea
                        name="prioritized_hazard_and_impact"
                        label={strings.riskDescriptionLabel}
                        value={value?.prioritized_hazard_and_impact}
                        onChange={setFieldValue}
                        error={getErrorString(error?.prioritized_hazard_and_impact)}
                        maxWords={wordLimits.prioritized_hazard_and_impact}
                    />
                    <MultiFileObjectInput
                        name="hazard_impact_files"
                        url="/api/v2/eap-file/multiple/"
                        accept={EAP_ACCEPTED_FILE_FORMATS}
                        value={value?.hazard_impact_files}
                        onChange={setFieldValue}
                        error={getErrorObject(error?.hazard_impact_files)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                        description={strings.uploadFileLabel}
                    >
                        {strings.selectFilesLabel}
                    </MultiFileObjectInput>
                </FieldGroup>
                <FieldGroup
                    heading={strings.riskProtocol}
                    description={strings.riskProtocolDescription}
                    required
                >
                    <RepeatableList
                        addLabel={strings.addButtonLabel}
                        onAdd={potentialRisks.add}
                        error={getErrorString(error?.potential_risks)}
                    >
                        {value.potential_risks?.map((potentialRisk) => (
                            <PotentialRiskInput
                                key={potentialRisk.client_id}
                                value={potentialRisk}
                                onChange={potentialRisks.update}
                                onRemove={potentialRisks.remove}
                                error={getErrorObject(
                                    potentialRisksError?.[potentialRisk.client_id],
                                )}
                            />
                        ))}
                    </RepeatableList>
                    <TextArea
                        name="risks_selected_protocols"
                        label={strings.riskDescriptionLabel}
                        value={value?.risks_selected_protocols}
                        onChange={setFieldValue}
                        error={getErrorString(error?.risks_selected_protocols)}
                        maxWords={wordLimits.risks_selected_protocols}
                    />
                    <MultiFileObjectInput
                        name="risk_selected_protocols_files"
                        url="/api/v2/eap-file/multiple/"
                        accept={EAP_ACCEPTED_FILE_FORMATS}
                        value={value?.risk_selected_protocols_files}
                        onChange={setFieldValue}
                        error={getErrorObject(error?.risk_selected_protocols_files)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                        description={strings.uploadFileLabel}
                    >
                        {strings.selectFilesLabel}
                    </MultiFileObjectInput>
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.earlyActionSelection}
            >
                <FieldGroup
                    heading={strings.selectedEarlyAction}
                    description={strings.selectedEarlyActionDescription}
                    info={(
                        <ListView
                            layout="block"
                            spacing="xs"
                        >
                            <Description>
                                {resolveToComponent(
                                    strings.selectedEarlyActionDescription1,
                                    {
                                        earlyActionsLink: (
                                            <Link href="https://manual.forecast-based-financing.org/en/chapter/select-early-actions/">
                                                {strings.earlyActionsLink}
                                            </Link>
                                        ),
                                    },
                                )}
                            </Description>
                            <Description>{strings.selectedEarlyActionDescription2}</Description>
                            <Description>
                                <ul>
                                    <li>{strings.selectedEarlyActionDescription21}</li>
                                    <li>{strings.selectedEarlyActionDescription22}</li>
                                    <li>{strings.selectedEarlyActionDescription23}</li>
                                    <li>{strings.selectedEarlyActionDescription24}</li>
                                    <li>{strings.selectedEarlyActionDescription25}</li>
                                </ul>
                            </Description>
                            <Description>{strings.selectedEarlyActionDescription3}</Description>
                        </ListView>
                    )}
                    required
                >
                    <RepeatableList
                        addLabel={strings.addButtonLabel}
                        onAdd={earlyActions.add}
                        error={getErrorString(error?.early_actions)}
                    >
                        {value.early_actions?.map((earlyAction) => (
                            <EarlyActionInput
                                key={earlyAction.client_id}
                                value={earlyAction}
                                onChange={earlyActions.update}
                                onRemove={earlyActions.remove}
                                error={getErrorObject(
                                    earlyActionsError?.[earlyAction.client_id],
                                )}
                            />
                        ))}
                    </RepeatableList>
                    <TextArea
                        name="selected_early_actions"
                        label={strings.riskDescriptionLabel}
                        value={value?.selected_early_actions}
                        onChange={setFieldValue}
                        error={getErrorString(error?.selected_early_actions)}
                        maxWords={wordLimits.selected_early_actions}
                    />
                    <MultiFileObjectInput
                        name="selected_early_actions_files"
                        url="/api/v2/eap-file/multiple/"
                        accept={EAP_ACCEPTED_FILE_FORMATS}
                        value={value?.selected_early_actions_files}
                        onChange={setFieldValue}
                        error={getErrorObject(error?.selected_early_actions_files)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                        description={strings.uploadFileLabel}
                    >
                        {strings.selectFilesLabel}
                    </MultiFileObjectInput>
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default RiskAnalysis;
