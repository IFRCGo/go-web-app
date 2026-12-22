import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BarChart,
    ListView,
    Section,
    SourceDisplay,
    Text,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    numericValueSelector,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type components } from '#generated/types';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

interface Props {
    selectedYear: number;
    selectedYearPending?: boolean;
    countryId: number;
}
type IncomeSource = components<'read'>['schemas']['FDRSIncome'];

function incomeSourceLabelSelector(source: IncomeSource) {
    return source.indicator_details.title;
}

function incomeSourceDescriptionSelector(source: IncomeSource) {
    return source.indicator_details.description;
}

function NationalSocietyIncomeSourceBreakdown(props: Props) {
    const {
        countryId,
        selectedYear,
        selectedYearPending,
    } = props;

    const strings = useTranslation(i18n);
    const { countryResponse } = useOutletContext<CountryOutletContext>();
    const {
        response: countryIncomeResponse,
        pending: countryIncomeResponsePending,
        error: countryIncomeResponseError,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/country-income/',
        query: { country: countryId },
    });

    const incomeListForSelectedYear = useMemo(
        () => countryIncomeResponse?.results?.filter(
            ({ date }) => new Date(date).getFullYear() === selectedYear,
        ).map(({ value, indicator_details, ...other }) => {
            if (isNotDefined(value) || value <= 0 || isNotDefined(indicator_details)) {
                return undefined;
            }

            return {
                ...other,
                indicator_details,
                value,
            };
        }).filter(isDefined),
        [countryIncomeResponse, selectedYear],
    );

    const heading = resolveToString(
        strings.incomeSourceBreakdownHeading,
        { year: selectedYear },
    );

    return (
        <Section
            heading={heading}
            footerActions={isDefined(countryResponse?.fdrs)
                && isDefined(countryResponse.society_name) ? (
                    <ListView>
                        <SourceDisplay>
                            <Link
                                href={`https://data.ifrc.org/fdrs/national-society/${countryResponse.fdrs}`}
                                external
                                variant="underline"
                            >
                                {resolveToString(
                                    strings.incomeSourceBreakdownSource,
                                    {
                                        nationalSociety: countryResponse.society_name,
                                    },
                                )}
                            </Link>
                        </SourceDisplay>
                        <Text variant="strong">
                            {selectedYear}
                        </Text>
                    </ListView>
                ) : undefined}
            pending={countryIncomeResponsePending || selectedYearPending}
            errored={isDefined(countryIncomeResponseError)}
            empty={isNotDefined(incomeListForSelectedYear)
                || incomeListForSelectedYear.length === 0}
            messages={{ empty: strings.incomeSourceBreakdownNotAvailableMessage }}
        >
            <BarChart
                ariaLabel={heading}
                data={incomeListForSelectedYear}
                labelSelector={incomeSourceLabelSelector}
                tooltipSelector={incomeSourceDescriptionSelector}
                valueSelector={numericValueSelector}
                keySelector={numericIdSelector}
                maxRows={incomeListForSelectedYear?.length}
                format="compact"
            />
        </Section>
    );
}

export default NationalSocietyIncomeSourceBreakdown;
