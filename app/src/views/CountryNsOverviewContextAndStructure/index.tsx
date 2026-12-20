import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Section,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    DEFAULT_INVALID_TEXT,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    compareNumber,
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import NationalSocietyContacts from './NationalSocietyContacts';
import NationalSocietyDirectory from './NationalSocietyDirectory';
import NationalSocietyIncomeOverTime from './NationalSocietyIncomeOverTime';
import NationalSocietyIncomeSourceBreakdown from './NationalSocietyIncomeSourceBreakdown';
import NationalSocietyIndicators from './NationalSocietyIndicators';
import NationalSocietyKeyDocuments from './NationalSocietyKeyDocuments';
import NationalSocietyLocalUnits from './NationalSocietyLocalUnits';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { countryId, countryResponse } = useOutletContext<CountryOutletContext>();
    const strings = useTranslation(i18n);
    const [selectedYearForIncome, setSelectedYearForIncome] = useState(
        () => new Date().getFullYear(),
    );

    const {
        response: databankResponse,
        pending: databankResponsePending,
        error: databankResponseError,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/country/{id}/databank/',
        pathVariables: isDefined(countryId) ? { id: Number(countryId) } : undefined,
        onSuccess: (response) => {
            if (response && response.fdrs_annual_income
                && response.fdrs_annual_income.length === 0
            ) {
                return;
            }

            const timestampList = response.fdrs_annual_income.map(
                ({ date }) => new Date(date).getTime(),
            );

            const sortedIncomeList = timestampList.sort(
                (a, b) => compareNumber(a, b, -1),
            );

            setSelectedYearForIncome(new Date(sortedIncomeList[0]!).getFullYear());
        },
    });

    const countryName = countryResponse?.name ?? DEFAULT_INVALID_TEXT;

    return (
        <TabPage
            actions={<WikiLink pathName="user_guide/Country_Pages#context-and-structure" />}
        >
            <NationalSocietyIndicators
                databankResponse={databankResponse}
                pending={databankResponsePending}
                errored={isDefined(databankResponseError)}
            />
            {isDefined(countryResponse) && (
                <Section
                    heading={strings.keyLinksHeading}
                    layout="inline"
                    layoutOptions={{ wrap: true }}
                >
                    {isTruthyString(countryResponse.fdrs) && (
                        <Link
                            href={`https://data.ifrc.org/FDRS/national-society/${countryResponse.fdrs}`}
                            external
                            variant="primary"
                        >
                            {strings.nationalSocietyPageOnFDRS}
                        </Link>
                    )}
                    {isTruthyString(countryResponse.url_ifrc) && (
                        <Link
                            href={countryResponse.url_ifrc}
                            external
                            variant="primary"
                        >
                            {resolveToString(
                                strings.countryOnIFRC,
                                { countryName },
                            )}
                        </Link>
                    )}
                    {isTruthyString(countryResponse.iso3) && (
                        <Link
                            href={`https://reliefweb.int/country/${countryResponse.iso3}`}
                            external
                            variant="primary"
                        >
                            {resolveToString(
                                strings.countryOnReliefWeb,
                                { countryName },
                            )}
                        </Link>
                    )}
                    {isTruthyString(countryResponse.society_url) && (
                        <Link
                            href={countryResponse?.society_url}
                            external
                            variant="primary"
                        >
                            {resolveToString(
                                strings.countryRCHomepage,
                                { countryName },
                            )}
                        </Link>
                    )}
                    {isTruthyString(countryResponse.disaster_law_url) && (
                        <Link
                            href={countryResponse.disaster_law_url}
                            external
                            variant="primary"
                        >
                            {resolveToString(
                                strings.countryDisasterLaw,
                                { countryName },
                            )}
                        </Link>
                    )}
                </Section>
            )}
            <NationalSocietyLocalUnits />
            <ListView
                layout="grid"
                spacing="xl"
                layoutOptions={{ minColumnSize: 'md' }}
            >
                <NationalSocietyIncomeOverTime
                    selectedYear={selectedYearForIncome}
                    setSelectedYear={setSelectedYearForIncome}
                    databankResponse={databankResponse}
                    pending={databankResponsePending}
                    errored={isDefined(databankResponseError)}
                />
                {isDefined(countryId) && (
                    <NationalSocietyIncomeSourceBreakdown
                        selectedYear={selectedYearForIncome}
                        // NOTE: the databank decides the selected year
                        selectedYearPending={databankResponsePending}
                        countryId={Number(countryId)}
                    />
                )}
            </ListView>
            <ListView
                layout="grid"
                spacing="xl"
                layoutOptions={{
                    columnProportions: [1, 2],
                    minColumnSize: 'md',
                }}
            >
                <NationalSocietyDirectory />
                <NationalSocietyContacts />
            </ListView>
            <NationalSocietyKeyDocuments />
        </TabPage>
    );
}

Component.displayName = 'CountryNsOverviewContextAndStructure';
