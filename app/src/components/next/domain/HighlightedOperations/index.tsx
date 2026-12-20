import { useContext } from 'react';
import { FocusLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    ColorPreview,
    DateDisplay,
    InlineView,
    KeyFigure,
    LastUpdated,
    ListView,
    ProgressBar,
    Section,
    Tag,
    Tooltip,
} from '@ifrc-go/ui/next';
import {
    getPercentage,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import DomainContext from '#contexts/domain';
import useAuth from '#hooks/domain/useAuth';
import useUserMe from '#hooks/domain/useUserMe';
import { disasterCategoryColorMap } from '#utils/constants';
import {
    type GoApiResponse,
    type GoApiUrlQuery,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EventQueryParams = GoApiUrlQuery<'/api/v2/event/'>;
type EventResponse = GoApiResponse<'/api/v2/event/'>;
type EventListItem = NonNullable<EventResponse['results']>[number];

interface OperationCardProps {
    data: EventListItem;
    isSubscribed: boolean;
}

function OperationCard(props: OperationCardProps) {
    const {
        data: {
            id,
            name,
            ifrc_severity_level,
            ifrc_severity_level_update_date,
            ifrc_severity_level_display,
            updated_at,
            appeals,
            countries = [],
        },
        isSubscribed,
    } = props;

    const strings = useTranslation(i18n);
    const { invalidate } = useContext(DomainContext);
    const { isAuthenticated } = useAuth();

    const {
        pending: addSubscriptionPending,
        trigger: triggerAddSubscription,
    } = useLazyRequest({
        url: '/api/v2/add_subscription/',
        method: 'POST',
        body: (eventId: number) => ([{
            type: 'followedEvent',
            value: eventId,
        }]),
        onSuccess: () => {
            invalidate('user-me');
        },
    });

    const {
        pending: removeSubscriptionPending,
        trigger: triggerRemoveSubscription,
    } = useLazyRequest({
        url: '/api/v2/del_subscription/',
        method: 'POST',
        body: (eventId: number) => ([{
            value: eventId,
        }]),
        onSuccess: () => {
            invalidate('user-me');
        },
    });

    const targetedPopulation = sumSafe(appeals.map((appeal) => appeal.num_beneficiaries));
    const amountRequested = sumSafe(appeals.map((appeal) => appeal.amount_requested));
    const amountFunded = sumSafe(appeals.map((appeal) => appeal.amount_funded));
    const coverage = getPercentage(amountFunded, amountRequested);
    const appealTypes = appeals.map((appeal) => appeal.atype_display);
    const hasAppealTypes = appealTypes.length > 0;
    const severityColor = isDefined(ifrc_severity_level)
        ? disasterCategoryColorMap[ifrc_severity_level]
        : undefined;

    let countriesInfoDisplay = strings.highlightedOperationsNoCountryLabel;
    if (countries.length === 1) {
        countriesInfoDisplay = countries[0]?.name ?? '?';
    } else if (countries.length > 1) {
        countriesInfoDisplay = strings.highlightedOperationsMultipleCountriesLabel;
    }

    return (
        <Card
            heading={(
                <>
                    {isDefined(severityColor) && (
                        <>
                            <ColorPreview value={severityColor} />
                            {' '}
                        </>
                    )}
                    <Link
                        to="emergenciesLayout"
                        urlParams={{ emergencyId: id }}
                    >
                        {name}
                    </Link>
                    {/* NOTE: shown on hovering the heading (the dot and the title) */}
                    {isDefined(severityColor) && (
                        <Tooltip
                            description={(
                                <ListView
                                    layout="block"
                                    spacing="sm"
                                >
                                    <ListView spacing="xs">
                                        <ColorPreview
                                            value={severityColor}
                                            size="sm"
                                        />
                                        {ifrc_severity_level_display}
                                        <DateDisplay value={ifrc_severity_level_update_date} />
                                    </ListView>
                                    <InlineView
                                        before={<FocusLineIcon />}
                                        spacing="xs"
                                        wrapBreakpoint="none"
                                    >
                                        {countriesInfoDisplay}
                                    </InlineView>
                                </ListView>
                            )}
                        />
                    )}
                </>
            )}
            actions={isAuthenticated && (
                <Button
                    name={id}
                    disabled={addSubscriptionPending || removeSubscriptionPending}
                    onClick={isSubscribed
                        ? triggerRemoveSubscription
                        : triggerAddSubscription}
                >
                    {isSubscribed
                        ? strings.highlightedOperationsUnfollowButtonLabel
                        : strings.highlightedOperationsFollowButtonLabel}
                </Button>
            )}
            description={(
                <ListView
                    spacing="sm"
                    layoutOptions={{
                        // NOTE: keeps the last update at the end without an appeal type
                        align: hasAppealTypes ? 'between' : 'end',
                        wrap: true,
                    }}
                >
                    {hasAppealTypes && (
                        <Tag label={appealTypes.join(', ')} />
                    )}
                    <LastUpdated date={updated_at} />
                </ListView>
            )}
            footer={(
                <ProgressBar
                    heading={strings.highlightedOperationsFundingCoverageLabel}
                    value={coverage}
                    totalValue={100}
                    withPercentage
                />
            )}
            layout="grid"
            layoutOptions={{ minColumnSize: 'xs' }}
            withEllipsizedHeading
            withCompactHeading
        >
            <KeyFigure
                label={(
                    <Link
                        to="emergenciesLayout"
                        urlParams={{ emergencyId: id }}
                    >
                        {strings.highlightedOperationsTargetedPopulationLabel}
                    </Link>
                )}
                value={targetedPopulation}
                format="compact"
            />
            <KeyFigure
                label={(
                    <Link
                        to="emergencyDocuments"
                        urlParams={{ emergencyId: id }}
                    >
                        {strings.highlightedOperationsFundingLabel}
                    </Link>
                )}
                value={amountRequested}
                format="compact"
            />
        </Card>
    );
}

interface CountryProps {
    variant: 'country';
    countryId: number;
}

interface RegionProps {
    variant: 'region';
    regionId: number;
}

interface GlobalProps {
    variant: 'global';
}

type Props = CountryProps | RegionProps | GlobalProps;

function getQuery(props: Props): EventQueryParams {
    if (props.variant === 'global') {
        return { is_featured: true };
    }

    if (props.variant === 'country') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);

        return {
            countries__in: props.countryId,
            disaster_start_date__gte: thirtyDaysAgo.toISOString(),
            ordering: '-disaster_start_date',
        };
    }

    return {
        is_featured_region: true,
        regions__in: props.regionId,
    };
}

function getViewAllSearch(props: Props) {
    if (props.variant === 'country') {
        return `country=${props.countryId}`;
    }
    if (props.variant === 'region') {
        return `region=${props.regionId}`;
    }
    return undefined;
}

/**
 * The featured operations, globally or of a region, or the recent ones of a
 * country, as cards with their key figures and funding coverage
 */
function HighlightedOperations(props: Props) {
    const { variant } = props;

    const strings = useTranslation(i18n);

    const {
        error: featuredEmergencyResponseError,
        pending: featuredEmergencyPending,
        response: featuredEmergencyResponse,
    } = useRequest({
        url: '/api/v2/event/',
        query: getQuery(props),
    });

    const meResponse = useUserMe();

    // FIXME: the subscription information should be sent from the server on
    // the emergency
    const subscriptionMap = listToMap(
        meResponse?.subscription?.filter(
            (sub) => isDefined(sub.event),
        ) ?? [],
        (sub) => sub.event ?? 'unknown',
        () => true,
    );

    const featuredEmergencies = featuredEmergencyResponse?.results;

    const viewAllLabels: Record<Props['variant'], string> = {
        country: strings.highlightedOperationsViewAllInCountryLabel,
        region: strings.highlightedOperationsViewAllInRegionLabel,
        global: strings.highlightedOperationsViewAllLabel,
    };

    return (
        <Section
            heading={variant === 'country'
                ? strings.highlightedOperationsCountryHeading
                : strings.highlightedOperationsHeading}
            actions={(
                <Link
                    to="allEmergencies"
                    urlSearch={getViewAllSearch(props)}
                    variant="underline"
                    withLinkIcon
                >
                    {viewAllLabels[variant]}
                </Link>
            )}
            pending={featuredEmergencyPending}
            errored={isDefined(featuredEmergencyResponseError)}
            empty={isNotDefined(featuredEmergencies) || featuredEmergencies.length === 0}
            layout="grid"
            layoutOptions={{
                numPreferredColumns: 3,
                minColumnSize: 'lg',
            }}
        >
            {featuredEmergencies?.map((emergency) => (
                <OperationCard
                    key={emergency.id}
                    data={emergency}
                    isSubscribed={subscriptionMap[emergency.id] ?? false}
                />
            ))}
        </Section>
    );
}

export default HighlightedOperations;
