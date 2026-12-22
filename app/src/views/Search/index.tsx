import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';
import {
    ChevronLeftLineIcon,
    ChevronRightLineIcon,
    CloseLineIcon,
    SearchLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BlockLoading,
    Button,
    InlineView,
    ListView,
    Message,
    Text,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    resolveToString,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    compareNumber,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import Page from '#components/next/Page';
import useInputState from '#hooks/useInputState';
import useUrlSearchState from '#hooks/useUrlSearchState';
import { defaultRanking } from '#utils/common';
import {
    KEY_URL_SEARCH,
    SEARCH_TEXT_LENGTH_MIN,
} from '#utils/constants';
import type { GoApiResponse } from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import ResultList from './ResultList';
import ResultTable from './ResultTable';

import i18n from './i18n.json';

type SearchResponse = GoApiResponse<'/api/v1/search/'>;

const MAX_VIEW_PER_SECTION = 5;
// TODO: update typing after removal of projects
type SearchResponseKeys = Exclude<keyof SearchResponse, 'projects'>;

function isListTypeResult(
    resultKey: SearchResponseKeys,
): resultKey is Extract<SearchResponseKeys, 'regions' | 'countries' | 'district_province_response'> {
    return resultKey === 'regions' || resultKey === 'countries' || resultKey === 'district_province_response';
}

const feedbackLink = 'https://forms.office.com/e/YEzYKfMwSB';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const [activeView, setActiveView] = useState<SearchResponseKeys | undefined>();

    const [urlSearchValue, setUrlSearchValue] = useUrlSearchState<string | undefined>(
        KEY_URL_SEARCH,
        (searchString) => searchString ?? undefined,
        (searchString) => searchString,
    );

    const [searchStringTemp, setSearchStringTemp] = useInputState(
        urlSearchValue,
        (newValue) => {
            setActiveView(undefined);
            return newValue;
        },
    );

    const setUrlSearchValueWithSideEffect = useCallback(
        (newSearchValue: string | undefined) => {
            setUrlSearchValue(newSearchValue);
            setActiveView(undefined);
        },
        [setUrlSearchValue],
    );

    useEffect(
        () => {
            setSearchStringTemp(urlSearchValue);
        },
        [urlSearchValue, setSearchStringTemp],
    );

    const strings = useTranslation(i18n);
    const {
        pending: searchPending,
        response: searchResponseRaw,
    } = useRequest({
        skip: isNotDefined(urlSearchValue),
        url: '/api/v1/search/',
        query: { [KEY_URL_SEARCH]: urlSearchValue ?? '' },
        preserveResponse: true,
    });

    // TODO: remove this filtering after removal of projects
    const searchResponse = useMemo(() => {
        if (isNotDefined(searchResponseRaw)) {
            return undefined;
        }

        const {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            projects,
            ...others
        } = searchResponseRaw;

        return others;
    }, [searchResponseRaw]);

    const headingStringMap = useMemo<Record<SearchResponseKeys, string>>(
        () => ({
            emergencies: strings.searchEmergenciesTitle,
            reports: strings.searchReportsTitle,
            surge_alerts: strings.searchSurgeAlertsTitle,
            surge_deployments: strings.searchSurgeDeploymentsTitle,
            rapid_response_deployments: strings.searchRapidResponseDeploymentsTitle,

            district_province_response: strings.searchProvincesTitle,
            regions: strings.searchRegionsTitle,
            countries: strings.searchCountriesTitle,
        }),
        [
            strings.searchEmergenciesTitle,
            strings.searchReportsTitle,
            strings.searchSurgeAlertsTitle,
            strings.searchSurgeDeploymentsTitle,
            strings.searchRapidResponseDeploymentsTitle,
            strings.searchProvincesTitle,
            strings.searchRegionsTitle,
            strings.searchCountriesTitle,
        ],
    );

    const handleClearSearchInput = useCallback(() => {
        setSearchStringTemp(undefined);
        setUrlSearchValueWithSideEffect(undefined);
    }, [setUrlSearchValueWithSideEffect, setSearchStringTemp]);

    // NOTE: the search runs on submit, so Enter in the input starts it too
    const handleSearchSubmit = useCallback(
        (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const searchStringSafe = searchStringTemp?.trim() ?? '';
            if (searchStringSafe.length >= SEARCH_TEXT_LENGTH_MIN) {
                setUrlSearchValueWithSideEffect(searchStringSafe);
            }
        },
        [
            searchStringTemp,
            setUrlSearchValueWithSideEffect,
        ],
    );

    const rankedSearchResponseKeys = useMemo(
        () => {
            const searchResponseKeys = Object.keys(searchResponse ?? {}) as SearchResponseKeys[];

            function getAverageScore(
                results: { score: number | null | undefined }[] | undefined | null,
            ) {
                const scoreList = results?.map((result) => result.score);
                if (isNotDefined(scoreList) || scoreList.length === 0) {
                    return 0;
                }

                const totalScore = sumSafe(scoreList) ?? 0;
                return totalScore / scoreList.length;
            }

            function compareStaticKey(a: string, b: string, direction?: number) {
                const staticKeyRanking: Record<string, number> = {
                    regions: 1,
                    countries: 2,
                    district_province_response: 3,
                };

                return compareNumber(
                    staticKeyRanking[a] ?? 4,
                    staticKeyRanking[b] ?? 4,
                    direction,
                );
            }

            searchResponseKeys.sort(
                (a, b) => {
                    const aScore = getAverageScore(searchResponse?.[a]) ?? 0;
                    const bScore = getAverageScore(searchResponse?.[b]) ?? 0;

                    const aDefaultRank = defaultRanking[a];
                    const bDefaultRank = defaultRanking[b];

                    return compareStaticKey(a, b)
                        || compareNumber(aScore, bScore, -1)
                        || compareNumber(aDefaultRank, bDefaultRank, -1);
                },
            );
            return searchResponseKeys;
        },
        [searchResponse],
    );

    const activeViewAction = useMemo(
        () => {
            if (isNotDefined(activeView)) {
                return undefined;
            }

            return (
                <Button
                    name={undefined}
                    variant="tertiary"
                    before={<ChevronLeftLineIcon />}
                    onClick={setActiveView}
                >
                    {strings.searchGoBack}
                </Button>
            );
        },
        [activeView, strings.searchGoBack],
    );

    const trimmedSearchString = isDefined(searchStringTemp) ? searchStringTemp.trim() : '';
    const emptyText = useMemo(
        () => {
            if (trimmedSearchString.length < SEARCH_TEXT_LENGTH_MIN) {
                return strings.searchThreeCharactersRequired;
            }

            if (urlSearchValue !== trimmedSearchString) {
                return strings.searchHint;
            }

            return strings.searchResultQuery;
        },
        [
            strings.searchThreeCharactersRequired,
            strings.searchHint,
            strings.searchResultQuery,
            urlSearchValue,
            trimmedSearchString,
        ],
    );

    return (
        <Page
            title={strings.searchPageTitle}
            heading={strings.searchPageSearchForKeyword}
            description={(
                <ListView
                    layout="block"
                    spacing="xl"
                >
                    <form onSubmit={handleSearchSubmit}>
                        <InlineView
                            after={(
                                <Button
                                    name={undefined}
                                    type="submit"
                                    disabled={trimmedSearchString.length < SEARCH_TEXT_LENGTH_MIN}
                                >
                                    {strings.searchGoButtonLabel}
                                </Button>
                            )}
                            spacing="sm"
                            alignItems="start"
                        >
                            <TextInput
                                name="search"
                                ariaLabel={strings.searchPageSearchForKeyword}
                                variant="general"
                                hint={strings.searchHint}
                                before={<SearchLineIcon />}
                                actions={searchStringTemp && (
                                    <Button
                                        name={undefined}
                                        variant="icon"
                                        ariaLabel={strings.searchClearButtonLabel}
                                        onClick={handleClearSearchInput}
                                    >
                                        <CloseLineIcon />
                                    </Button>
                                )}
                                value={searchStringTemp}
                                onChange={setSearchStringTemp}
                                placeholder={strings.searchEnterAtLeastThreeCharacters}
                                autoFocus
                            />
                        </InlineView>
                    </form>
                    <ListView
                        layout="block"
                        layoutOptions={{ align: 'center' }}
                    >
                        <Text variant="light">
                            {strings.searchPageFeedbackLinkText}
                        </Text>
                        <Link
                            href={feedbackLink}
                            external
                        >
                            {strings.searchPageFeedbackButton}
                        </Link>
                    </ListView>
                </ListView>
            )}
        >
            {searchPending && <BlockLoading />}
            {!searchPending && !searchResponse && (
                <Message
                    icon={<SearchLineIcon />}
                    description={emptyText}
                />
            )}
            {!searchPending && searchResponse && activeView && !isListTypeResult(activeView) && (
                <ResultTable
                    searchResponse={searchResponse}
                    resultKey={activeView}
                    heading={headingStringMap[activeView]}
                    actions={activeViewAction}
                />
            )}
            {!searchPending && searchResponse && activeView && isListTypeResult(activeView) && (
                <ResultList
                    searchResponse={searchResponse}
                    resultKey={activeView}
                    heading={headingStringMap[activeView]}
                    actions={activeViewAction}
                />
            )}
            {!searchPending && searchResponse && isNotDefined(activeView) && (
                rankedSearchResponseKeys.map((searchResponseKey) => {
                    const data = searchResponse?.[searchResponseKey];

                    if (isNotDefined(data) || data.length === 0) {
                        return null;
                    }

                    const heading = headingStringMap[searchResponseKey];
                    const action = data.length > MAX_VIEW_PER_SECTION ? (
                        <Button
                            name={searchResponseKey}
                            variant="tertiary"
                            after={<ChevronRightLineIcon />}
                            onClick={setActiveView}
                        >
                            {resolveToString(
                                strings.searchViewAll,
                                {
                                    searchCategory: heading,
                                    numResults: data.length,
                                },
                            )}
                        </Button>
                    ) : undefined;

                    if (isListTypeResult(searchResponseKey)) {
                        return (
                            <ResultList
                                key={searchResponseKey}
                                searchResponse={searchResponse}
                                resultKey={searchResponseKey}
                                maxItems={MAX_VIEW_PER_SECTION}
                                heading={heading}
                                actions={action}
                            />
                        );
                    }

                    return (
                        <ResultTable
                            key={searchResponseKey}
                            searchResponse={searchResponse}
                            resultKey={searchResponseKey}
                            maxItems={MAX_VIEW_PER_SECTION}
                            heading={heading}
                            actions={action}
                        />
                    );
                })
            )}
        </Page>
    );
}

Component.displayName = 'Search';
