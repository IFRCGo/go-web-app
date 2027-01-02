import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    createNumberColumn,
    createStringColumn,
    DataDisplay,
    DataDisplayList,
    Description,
    ExpandableSection,
    ListView,
    Section,
    Table,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    formatDate,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isTruthyString,
    listToMap,
} from '@togglecorp/fujs';

import SectorIcon from '#components/domain/SectorIcon';
import ClampedContent from '#components/next/ClampedContent';
import DrefSummaryDisclaimer from '#components/next/domain/DrefSummaryDisclaimer';
import DrefSummarySourceLabel from '#components/next/domain/DrefSummarySourceLabel';
import DrefSummaryText from '#components/next/domain/DrefSummaryText';
import { type components } from '#generated/types';
import {
    type EmergencyDrefRevisionKind,
    getDrefSummary,
    getEmergencyDrefStrategy,
} from '#utils/domain/emergency';
import { type EmergencyOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';
import styles from './styles.module.css';

type PlannedIntervention = components<'read'>['schemas']['PlannedIntervention'];
type Indicator = NonNullable<PlannedIntervention['indicators']>[number];
type InterventionTitle = components<'read'>['schemas']['DrefPlannedInterventionTitleEnumKey'];
type NeedTitle = components<'read'>['schemas']['DrefIdentifiedNeedTitleEnumKey'];

// auto-bulleting text areas persist "• " as soon as an empty field is focused,
// so a value can be non-empty yet render blank. Trimming alone leaves "•".
const BLANK_CONTENT_PATTERN = /^[\s•]*$/;
function hasContent(value: string | null | undefined) {
    return isTruthyString(value) && !BLANK_CONTENT_PATTERN.test(value);
}

// needs are recorded per sector for the operation, so each intervention shows
// the one matching its sector. These two titles differ between the enums, and
// coordination / secretariat / NS strengthening have no need counterpart.
const NEED_TITLE_BY_INTERVENTION_TITLE: Partial<Record<InterventionTitle, NeedTitle>> = {
    multi_purpose_cash: 'multi_purpose_cash_grants',
    environmental_sustainability: 'environment_sustainability',
};

// NOTE: an indicator's id is optional in the schema, and the list is static
function indicatorKeySelector(_: Indicator, index: number) {
    return index;
}

interface BoxProps {
    heading: string;
    content: string | null | undefined;
}

function Box(props: BoxProps) {
    const {
        heading,
        content,
    } = props;

    return (
        <DataDisplay
            label={heading}
            layout="block"
            surface="contrast"
            value={(
                <ClampedContent
                    size="sm"
                    resetKey={content}
                >
                    <Description withLineBreaks>
                        {content}
                    </Description>
                </ClampedContent>
            )}
        />
    );
}

interface InterventionProps {
    data: PlannedIntervention;
    revisionKind: EmergencyDrefRevisionKind;
    needDescription: string | undefined;
}

function Intervention(props: InterventionProps) {
    const {
        data: intervention,
        revisionKind,
        needDescription,
    } = props;

    const strings = useTranslation(i18n);
    const isApplication = revisionKind === 'application';
    // person_assisted is only captured by the final report form
    const showPeopleReached = revisionKind === 'final-report';

    // each revision contributes one field beside Needs
    const stageBox = {
        application: {
            heading: strings.plannedOperationPriorityActionsHeading,
            content: intervention.description,
        },
        'operational-update': {
            heading: strings.plannedOperationProgressSoFarHeading,
            content: intervention.progress_towards_outcome,
        },
        'final-report': {
            heading: strings.plannedOperationAchievementsHeading,
            content: intervention.narrative_description_of_achievements,
        },
    }[revisionKind];

    const boxes = [
        {
            key: 'needs',
            heading: strings.plannedOperationNeedsHeading,
            content: needDescription,
        },
        {
            key: 'stage',
            ...stageBox,
        },
        {
            key: 'activities',
            heading: strings.plannedOperationActivitiesHeading,
            // the application already shows description as its priority actions
            content: isApplication ? undefined : intervention.description,
        },
    ].filter(({ content }) => hasContent(content));

    // NOTE: an odd trailing box spans the whole row instead of leaving an
    // empty track beside it
    const trailingBox = boxes.length % 2 === 1 ? boxes[boxes.length - 1] : undefined;
    const pairedBoxes = isDefined(trailingBox) ? boxes.slice(0, -1) : boxes;

    const indicators = intervention.indicators ?? [];
    const hasIndicators = indicators.length > 0;

    const indicatorColumns = useMemo(
        () => ([
            createStringColumn<Indicator, number>(
                'title',
                strings.plannedOperationIndicatorsLabel,
                (indicator) => indicator.title,
                { stretch: true },
            ),
            createNumberColumn<Indicator, number>(
                'target',
                strings.plannedOperationTargetedLabel,
                (indicator) => indicator.target,
            ),
            ...(isApplication ? [] : [
                createNumberColumn<Indicator, number>(
                    'actual',
                    strings.plannedOperationActualsLabel,
                    (indicator) => indicator.actual,
                ),
            ]),
        ]),
        [strings, isApplication],
    );

    return (
        <ExpandableSection
            icon={(
                <img
                    className={styles.sectorImage}
                    src={intervention.image_url}
                    alt=""
                />
            )}
            heading={intervention.title_display}
            withCompactHeading
            summary={(
                <DataDisplayList
                    layout="grid"
                    layoutOptions={{
                        numPreferredColumns: showPeopleReached ? 3 : 2,
                        minColumnSize: 'sm',
                    }}
                    variant="strong-value"
                >
                    <DataDisplay
                        label={strings.plannedOperationBudgetLabel}
                        value={intervention.budget}
                        valueType="number"
                    />
                    <DataDisplay
                        label={strings.plannedOperationPeopleTargetedLabel}
                        value={intervention.person_targeted}
                        valueType="number"
                    />
                    {showPeopleReached && (
                        <DataDisplay
                            label={strings.plannedOperationPeopleReachedLabel}
                            value={intervention.person_assisted}
                            valueType="number"
                        />
                    )}
                </DataDisplayList>
            )}
        >
            <Section empty={!hasIndicators && boxes.length === 0}>
                {hasIndicators && (
                    <Table
                        caption={strings.plannedOperationIndicatorsLabel}
                        data={indicators}
                        keySelector={indicatorKeySelector}
                        columns={indicatorColumns}
                    />
                )}
                {pairedBoxes.length > 0 && (
                    <DataDisplayList
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 2, minColumnSize: 'md' }}
                    >
                        {pairedBoxes.map(({ key, heading, content }) => (
                            <Box
                                key={key}
                                heading={heading}
                                content={content}
                            />
                        ))}
                    </DataDisplayList>
                )}
                {isDefined(trailingBox) && (
                    <Box
                        heading={trailingBox.heading}
                        content={trailingBox.content}
                    />
                )}
            </Section>
        </ExpandableSection>
    );
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const {
        emergencyResponse,
        emergencyResponsePending,
    } = useOutletContext<EmergencyOutletContext>();
    const {
        pending: sectorsPending,
        response: sectorsResponse,
    } = useRequest({
        url: '/api/v2/primarysector',
    });

    const sectorMap = listToMap(sectorsResponse, ({ key }) => key);
    const strings = useTranslation(i18n);

    const drefStrategy = useMemo(
        () => getEmergencyDrefStrategy(emergencyResponse),
        [emergencyResponse],
    );

    const drefSummary = getDrefSummary(emergencyResponse);

    const plannedInterventions = drefStrategy?.plannedInterventions;
    const earlyActions = drefStrategy?.earlyActions;
    const needByTitle = useMemo(
        () => listToMap(drefStrategy?.needsIdentified ?? [], ({ title }) => title as string),
        [drefStrategy],
    );

    // summary_of_change belongs to the ops update, so only show it on that revision
    const opsUpdate = drefStrategy?.revisionKind === 'operational-update'
        ? emergencyResponse?.dref?.operational_update_details
        : undefined;
    const summaryOfChange = opsUpdate?.summary_of_change;
    const opsUpdateDate = formatDate(opsUpdate?.update_date);

    // An approved ops update converts the operation to a response, after which
    // the revision's interventions are the current plan. Only imminent DREFs
    // carry proposed actions, so presence alone identifies the phase.
    const showEarlyActions = !drefStrategy?.hasApprovedOpsUpdate
        && (earlyActions?.length ?? 0) > 0;

    // the anticipatory phase is its own layout: early actions replace the
    // strategy summary and the planned operations
    const showPlannedOperations = !showEarlyActions
        && (plannedInterventions?.length ?? 0) > 0;
    const showStrategySummary = !showEarlyActions
        && (isTruthyString(drefSummary?.operational_strategy)
            || isTruthyString(drefSummary?.people_centered_approach));

    return (
        <TabPage
            pending={sectorsPending || emergencyResponsePending}
            empty={!showEarlyActions
                && !showPlannedOperations
                && !showStrategySummary
                && !isTruthyString(summaryOfChange)}
        >
            {isTruthyString(summaryOfChange) && (
                <Section
                    heading={isTruthyString(opsUpdateDate)
                        ? resolveToString(
                            strings.summaryOfUpdatesHeading,
                            { date: opsUpdateDate },
                        )
                        : strings.summaryOfUpdatesHeadingWithoutDate}
                >
                    <Description withLineBreaks>
                        {summaryOfChange}
                    </Description>
                </Section>
            )}
            {showStrategySummary && (
                <ListView layout="block">
                    <ListView
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 2, minColumnSize: 'md' }}
                    >
                        {isTruthyString(drefSummary?.operational_strategy) && (
                            <Card
                                heading={strings.operationStrategyHeading}
                                footer={(
                                    <DrefSummarySourceLabel
                                        source={drefSummary?.source}
                                        section={strings.operationStrategySource}
                                    />
                                )}
                            >
                                <DrefSummaryText
                                    value={drefSummary?.operational_strategy}
                                    baseHeadingLevel={3}
                                />
                            </Card>
                        )}
                        {isTruthyString(drefSummary?.people_centered_approach) && (
                            <Card
                                heading={strings.peopleCentredApproachHeading}
                                footer={(
                                    <DrefSummarySourceLabel
                                        source={drefSummary?.source}
                                        section={strings.peopleCentredApproachSource}
                                    />
                                )}
                            >
                                <DrefSummaryText
                                    value={drefSummary?.people_centered_approach}
                                    baseHeadingLevel={3}
                                />
                            </Card>
                        )}
                    </ListView>
                    <DrefSummaryDisclaimer multiple />
                </ListView>
            )}
            {showEarlyActions && earlyActions?.map((action) => (
                <Section
                    key={action.id}
                    heading={action.proposed_type_display}
                    actions={(
                        <DataDisplayList
                            layout="inline"
                            variant="strong-value"
                        >
                            <DataDisplay
                                label={strings.plannedOperationBudgetLabel}
                                value={action.total_budget}
                                valueType="number"
                            />
                        </DataDisplayList>
                    )}
                >
                    {action.activities?.map((activity) => (
                        <ExpandableSection
                            key={activity.id}
                            heading={sectorMap?.[activity.sector]?.label}
                            icon={<SectorIcon sectorId={activity.sector} />}
                            withCompactHeading
                        >
                            <DataDisplay
                                label={strings.proposedActionActivityHeading}
                                layout="block"
                                surface="contrast"
                                value={activity.activity}
                                valueType="text"
                            />
                        </ExpandableSection>
                    ))}
                </Section>
            ))}
            {showPlannedOperations && (
                <Section heading={strings.plannedOperationHeading}>
                    {plannedInterventions?.map((intervention) => (
                        <Intervention
                            key={intervention.id}
                            data={intervention}
                            revisionKind={drefStrategy?.revisionKind ?? 'application'}
                            needDescription={needByTitle?.[
                                NEED_TITLE_BY_INTERVENTION_TITLE[intervention.title]
                                    ?? intervention.title
                            ]?.description ?? undefined}
                        />
                    ))}
                </Section>
            )}
        </TabPage>
    );
}

Component.displayName = 'EmergencyOperationStrategy';
