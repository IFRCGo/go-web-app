import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckboxFillIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    KeyFigureCard,
    ListView,
    Section,
    SourceDisplay,
    TabPage,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    compareNumber,
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import useCountry from '#hooks/domain/useCountry';
import usePermissions from '#hooks/domain/usePermissions';
import useDebouncedValue from '#hooks/useDebouncedValue';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import StrategicPrioritiesTable from './StrategicPrioritiesTable';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { countryId, countryResponse } = useOutletContext<CountryOutletContext>();
    const strings = useTranslation(i18n);

    const {
        isCountryPerAdmin,
        isSuperUser,
        isRegionPerAdmin,
    } = usePermissions();

    const countryDetails = useCountry({ id: Number(countryId) });
    const regionId = isDefined(countryDetails) ? Number(countryDetails?.region) : undefined;

    const isPerAdmin = isSuperUser
        || isCountryPerAdmin(Number(countryId))
        || isRegionPerAdmin(regionId);

    const {
        pending: publicPerStatsPending,
        response: publicPerStatsResponse,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/public-per-stats/',
        query: isDefined(countryId) ? { country: [Number(countryId)] } : undefined,
    });

    // NOTE: we assume the public-per-overview is ordered by assessment date
    const perId = publicPerStatsResponse?.results?.[0]?.id;

    const {
        pending: perProcessStatusPending,
        response: perProcessStatusResponse,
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
        skip: isNotDefined(perProcessStatusResponse?.assessment),
        url: '/api/v2/public-per-assessment/{id}/',
        pathVariables: {
            id: Number(perProcessStatusResponse?.assessment),
        },
    });

    const perPending = assessmentResponsePending
        || perProcessStatusPending
        || publicPerStatsPending;

    const strengthComponents = useMemo(
        () => {
            if (
                isNotDefined(assessmentResponse)
                || isNotDefined(assessmentResponse.area_responses)
            ) {
                return undefined;
            }

            const componentResponses = assessmentResponse.area_responses.map(
                (areaResponse) => (
                    areaResponse.component_responses
                ),
            ).flat();

            const componentResponsesWithDefinedRating = componentResponses.map(
                (componentResponse) => {
                    if (
                        isNotDefined(componentResponse)
                        || isNotDefined(componentResponse.rating_details)
                    ) {
                        return undefined;
                    }

                    return {
                        ...componentResponse,
                        rating_details: componentResponse.rating_details,
                    };
                },
            ).filter(isDefined);

            return componentResponsesWithDefinedRating.sort(
                (a, b) => compareNumber(a.rating_details.value, b.rating_details.value, -1),
            ).slice(0, 5);
        },
        [assessmentResponse],
    );

    const keyDevelopmentComponents = useMemo(
        () => {
            if (
                isNotDefined(assessmentResponse)
                || isNotDefined(assessmentResponse.area_responses)
            ) {
                return undefined;
            }

            const componentResponses = assessmentResponse.area_responses.map(
                (areaResponse) => (
                    areaResponse.component_responses
                ),
            ).flat().filter(isDefined).sort(
                (a, b) => compareNumber(a?.rating_details?.value, b?.rating_details?.value),
            );

            return componentResponses.slice(0, 5);
        },
        [assessmentResponse],
    );

    const {
        pending: countryPlanPending,
        response: countryPlanResponse,
    } = useRequest({
        skip: isNotDefined(countryId) || !countryResponse?.has_country_plan,
        url: '/api/v2/country-plan/{country}/',
        pathVariables: {
            country: Number(countryId),
        },
    });

    const {
        response: documentResponse,
        pending: documentResponsePending,
    } = useRequest({
        url: '/api/v2/country-document/',
        skip: isNotDefined(countryId),
        query: {
            country: isDefined(countryId) ? Number(countryId) : undefined,
            document_type: 'Our Strategic Plan',
            ordering: '-end_year',
        },
        preserveResponse: true,
    });

    const hasStrengthComponents = isDefined(strengthComponents) && strengthComponents.length > 0;
    const hasKeyDevelopmentComponents = isDefined(keyDevelopmentComponents)
        && keyDevelopmentComponents.length > 0;
    const perContentsDefined = hasStrengthComponents || hasKeyDevelopmentComponents;

    const hasCountryPlan = countryResponse?.has_country_plan;
    const pending = useDebouncedValue(countryPlanPending || perPending || documentResponsePending);

    return (
        <TabPage
            actions={<WikiLink pathName="user_guide/Country_Pages#strategic-priorities" />}
            pending={pending}
            empty={!hasCountryPlan && !perContentsDefined}
        >
            <Section
                description={strings.strategicPrioritiesDescription}
                withCenteredHeader
            />
            {hasCountryPlan && isDefined(countryPlanResponse) && (
                <Section
                    heading={strings.nsStrategicPrioritiesHeading}
                    footerActions={(
                        <SourceDisplay>
                            {strings.unifiedPlanning}
                        </SourceDisplay>
                    )}
                    layout="grid"
                    layoutOptions={{ minColumnSize: 'md' }}
                >
                    <ListView layout="block">
                        <ListView
                            layoutOptions={{ wrap: true }}
                            spacing="sm"
                        >
                            {(documentResponse?.results?.length ?? 0) > 0 && (
                                <Link
                                    href={documentResponse?.results?.[0]?.url}
                                    external
                                    download
                                    variant="secondary"
                                >
                                    {resolveToString(
                                        strings.strategicPlan,
                                        {
                                            year: documentResponse?.results?.[0]?.year_text,
                                        },
                                    )}
                                </Link>
                            )}
                            {isDefined(countryPlanResponse.public_plan_file) && (
                                <Link
                                    href={countryPlanResponse.public_plan_file}
                                    external
                                    download
                                    variant="secondary"
                                >
                                    {strings.countryPlan}
                                </Link>
                            )}
                            {isTruthyString(countryPlanResponse.internal_plan_file) && (
                                <Link
                                    href={countryPlanResponse.internal_plan_file}
                                    external
                                    download
                                    variant="secondary"
                                >
                                    {strings.countryPlanInternal}
                                </Link>
                            )}
                        </ListView>
                        <ListView
                            layout="grid"
                            layoutOptions={{ minColumnSize: 'xs' }}
                        >
                            <KeyFigureCard
                                value={countryPlanResponse.requested_amount}
                                label={strings.countryPlanKeyFigureRequestedAmount}
                                format="compact"
                            />
                            <KeyFigureCard
                                value={countryPlanResponse.people_targeted}
                                label={strings.countryPlanPeopleTargeted}
                                format="compact"
                            />
                        </ListView>
                    </ListView>
                    <StrategicPrioritiesTable
                        priorityData={countryPlanResponse.strategic_priorities}
                    />
                </Section>
            )}
            {perContentsDefined && (
                <ListView
                    layout="grid"
                    layoutOptions={{ minColumnSize: 'md' }}
                    spacing="lg"
                >
                    {hasStrengthComponents && (
                        <Section
                            heading={strings.strengthsHeading}
                            layout="grid"
                            layoutOptions={{ minColumnSize: 'md' }}
                        >
                            {strengthComponents?.map(
                                (strengthComponent) => (
                                    <Card
                                        key={strengthComponent.component}
                                        heading={strengthComponent?.component_details.title}
                                        withCompactHeading
                                        icon={isPerAdmin ? (
                                            <Text status="positive">
                                                <CheckboxFillIcon />
                                            </Text>
                                        ) : undefined}
                                    >
                                        {isPerAdmin
                                            && strengthComponent?.rating_details?.title}
                                    </Card>
                                ),
                            )}
                        </Section>
                    )}
                    {hasKeyDevelopmentComponents && (
                        <Section
                            heading={strings.keyDevelopmentPrioritiesHeading}
                            layout="grid"
                            layoutOptions={{ minColumnSize: 'md' }}
                        >
                            {keyDevelopmentComponents?.map(
                                (keyDevelopmentComponent) => (
                                    <Card
                                        key={keyDevelopmentComponent.component}
                                        heading={keyDevelopmentComponent?.component_details.title}
                                        withCompactHeading
                                        icon={isPerAdmin ? (
                                            <Text status="negative">
                                                <CheckboxFillIcon />
                                            </Text>
                                        ) : undefined}
                                    >
                                        {isPerAdmin
                                            && keyDevelopmentComponent?.rating_details?.title}
                                    </Card>
                                ),
                            )}
                        </Section>
                    )}
                </ListView>
            )}
        </TabPage>
    );
}

Component.displayName = 'CountryNsOverviewStrategicPriorities';
