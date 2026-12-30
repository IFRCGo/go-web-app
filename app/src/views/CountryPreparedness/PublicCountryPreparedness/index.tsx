import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    DataDisplayList,
    ListView,
    Message,
    Section,
    TabPage,
    Text,
} from '@ifrc-go/ui/next';
import {
    compareNumber,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import useLink from '#hooks/domain/useLink';
import { getFormattedComponentName } from '#utils/domain/per';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

function PublicCountryPreparedness() {
    const strings = useTranslation(i18n);

    const { perId, countryId } = useParams<{ perId: string, countryId: string }>();
    const { to: capacityHref } = useLink({
        external: false,
        to: 'countryNsOverviewCapacity',
        urlParams: { countryId },
    });

    const {
        pending: perStatsResponsePending,
        response: perStatsResponse,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/public-per-stats/',
        query: isDefined(countryId) && isDefined(perId) ? {
            country: [Number(countryId)],
            id: Number(perId),
        } : undefined,
    });

    const {
        pending: processStatusPending,
        response: processStatusResponse,
    } = useRequest({
        skip: isNotDefined(perId),
        url: '/api/v2/public-per-process-status/{id}/',
        pathVariables: {
            id: Number(perId),
        },
    });
    const {
        pending: assessmentResponsePending,
        response: assessmentResponse,
    } = useRequest({
        skip: isNotDefined(processStatusResponse?.assessment),
        url: '/api/v2/public-per-assessment/{id}/',
        pathVariables: {
            id: Number(processStatusResponse?.assessment),
        },
    });

    const {
        pending: prioritizationResponsePending,
        response: prioritizationResponse,
    } = useRequest({
        skip: isNotDefined(processStatusResponse?.prioritization),
        url: '/api/v2/public-per-prioritization/{id}/',
        pathVariables: {
            id: Number(processStatusResponse?.prioritization),
        },
    });

    const perStats = perStatsResponse?.results?.[0];

    const topFiveRatedComponents = useMemo(
        () => {
            if (isNotDefined(assessmentResponse)
                || isNotDefined(assessmentResponse.area_responses)
                || assessmentResponse.area_responses.length === 0
            ) {
                return undefined;
            }

            const componentList = assessmentResponse.area_responses.flatMap(
                (areaResponse) => (
                    areaResponse.component_responses?.map(
                        (componentResponse) => ({
                            rating: componentResponse.rating_details,
                            details: componentResponse.component_details,
                        }),
                    )
                ),
            ).filter(isDefined) ?? [];

            const topFiveComponents = [...componentList].sort(
                (a, b) => (
                    compareNumber(a.rating?.value ?? 0, b.rating?.value ?? 0, -1)
                ),
            ).slice(0, 5);

            return topFiveComponents;
        },
        [assessmentResponse],
    );

    const componentsToBeStrengthened = useMemo(
        () => {
            if (isNotDefined(prioritizationResponse)) {
                return undefined;
            }

            const componentsWithRating = prioritizationResponse.prioritized_action_responses?.map(
                (componentResponse) => ({
                    id: componentResponse.id,
                    details: componentResponse.component_details,
                }),
            ) ?? [];

            const components = componentsWithRating.map(
                (component) => ({
                    id: component.id,
                    label: component.details.title,
                    componentNumber: component.details.component_num,
                    componentLetter: component.details.component_letter,
                }),
            );

            return components;
        },
        [prioritizationResponse],
    );

    const pending = perStatsResponsePending
        || processStatusPending
        || assessmentResponsePending
        || prioritizationResponsePending;

    return (
        <TabPage
            heading={strings.publicNsPreparednessAndResponseCapacityHeading}
            backLink={{
                href: capacityHref,
                label: strings.publicGoBackButtonTitle,
            }}
            actions={<WikiLink pathName="user_guide/Preparedness#how-to-use-it" />}
            pending={pending}
        >
            <ListView layout="block">
                <DataDisplay
                    label={strings.publicLastUpdatedLabel}
                    value={processStatusResponse?.updated_at}
                    valueType="date"
                    variant="plain"
                    textSize="sm"
                />
                <DataDisplayList
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                    variant="strong-value"
                >
                    <DataDisplay
                        label={strings.publicStartDateLabel}
                        value={perStats?.date_of_assessment}
                        valueType="date"
                    />
                    <DataDisplay
                        label={strings.publicPerPhaseLabel}
                        value={processStatusResponse?.phase_display}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.publicFocalPointNameLabel}
                        value={perStats?.ns_focal_point_name}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.publicPerCycleLabel}
                        value={perStats?.assessment_number}
                        valueType="number"
                    />
                    <DataDisplay
                        label={strings.publicTypeOfAssessmentLabel}
                        value={perStats?.type_of_assessment?.name}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.publicFocalPointEmailTitle}
                        value={perStats?.ns_focal_point_email}
                        valueType="text"
                    />
                </DataDisplayList>
            </ListView>
            {(isDefined(topFiveRatedComponents) || isDefined(componentsToBeStrengthened)) && (
                <ListView
                    layout="grid"
                    spacing="xl"
                    layoutOptions={{ minColumnSize: 'md' }}
                >
                    {isDefined(topFiveRatedComponents) && (
                        <Section
                            heading={strings.publicHighlightedTopRatedComponentHeading}
                            layout="grid"
                            layoutOptions={{
                                numPreferredColumns: 2,
                                minColumnSize: 'md',
                            }}
                        >
                            {topFiveRatedComponents.map(
                                (component) => (
                                    <Card key={component.details.id}>
                                        {component.details.title}
                                    </Card>
                                ),
                            )}
                        </Section>
                    )}
                    {isDefined(componentsToBeStrengthened) && (
                        <Section heading={strings.publicPriorityComponentToBeStrengthenedHeading}>
                            {componentsToBeStrengthened.map(
                                (priorityComponent) => (
                                    <Text
                                        key={priorityComponent.id}
                                        variant="strong"
                                    >
                                        {getFormattedComponentName({
                                            component_num: priorityComponent.componentNumber,
                                            component_letter: priorityComponent.componentLetter,
                                            title: priorityComponent.label,
                                        })}
                                    </Text>
                                ),
                            )}
                        </Section>
                    )}
                </ListView>
            )}
            <Message
                heading={strings.publicComponentLimitedAccess}
                description={strings.publicComponentLimitedAccessDescription}
                actions={(
                    <Link
                        href="mailto:PER.Team@ifrc.org"
                        external
                        variant="secondary"
                    >
                        {strings.publicComponentRequestSeeMore}
                    </Link>
                )}
            />
        </TabPage>
    );
}

export default PublicCountryPreparedness;
