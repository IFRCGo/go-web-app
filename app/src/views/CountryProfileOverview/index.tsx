import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DataDisplayList,
    ListView,
    Section,
    SourceDisplay,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    getPercentage,
    joinList,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import CountrySeasonalCalendar from '#components/next/domain/CountrySeasonalCalendar';
import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import ClimateChart from './ClimateChart';
import PopulationMap from './PopulationMap';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const { countryId } = useOutletContext<CountryOutletContext>();

    const {
        pending: databankResponsePending,
        response: databankResponse,
        error: databankResponseError,
    } = useRequest({
        url: '/api/v2/country/{id}/databank/',
        skip: isNotDefined(countryId),
        pathVariables: isDefined(countryId) ? {
            id: Number(countryId),
        } : undefined,
    });

    const populationUnder18Percent = getPercentage(
        databankResponse?.unicef_population_under_18,
        databankResponse?.world_bank_population,
    );

    return (
        <TabPage
            pending={databankResponsePending}
            errored={isDefined(databankResponseError)}
            messages={{ errored: databankResponseError?.value?.messageForNotification }}
            empty={!databankResponsePending && isNotDefined(databankResponse)}
            actions={<WikiLink pathName="user_guide/Country_Pages#country-profile" />}
        >
            {isDefined(databankResponse) && (
                <Section
                    heading={strings.countryIndicatorsHeading}
                    footerActions={(
                        <SourceDisplay withMultipleSources>
                            {joinList([
                                <Link
                                    key="link-databank"
                                    href="https://data.worldbank.org"
                                    external
                                    variant="underline"
                                >
                                    {strings.dataBank}
                                </Link>,
                                <Link
                                    key="link-unicef"
                                    href="https://sdmx.data.unicef.org/overview.html"
                                    external
                                    variant="underline"
                                >
                                    {strings.unicef}
                                </Link>,
                                <Link
                                    key="link-hdr"
                                    href="https://hdr.undp.org/data-center"
                                    external
                                    variant="underline"
                                >
                                    {strings.hdr}
                                </Link>,
                            ], ', ')}
                        </SourceDisplay>
                    )}
                >
                    <DataDisplayList
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                        variant="strong-value"
                    >
                        <DataDisplay
                            label={strings.countryIndicatorsPopulationLabel}
                            value={databankResponse?.world_bank_population}
                            valueType="number"
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsPopulationUnder18Label}
                            value={populationUnder18Percent}
                            valueType="number"
                            formatOptions={{
                                suffix: ' %',
                                maximumFractionDigits: 2,
                            }}
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsUrbanPopulationLabel}
                            value={databankResponse?.world_bank_urban_population_percentage}
                            valueType="number"
                            formatOptions={{ suffix: ' %' }}
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsGDPLabel}
                            value={databankResponse?.world_bank_gdp}
                            valueType="number"
                            formatOptions={{
                                prefix: '$',
                                maximumFractionDigits: 0,
                            }}
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsCapitaLabel}
                            value={databankResponse?.world_bank_gni_capita}
                            valueType="number"
                            formatOptions={{
                                prefix: '$',
                                maximumFractionDigits: 0,
                            }}
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsPovertyLabel}
                            value={databankResponse?.world_bank_poverty_rate}
                            valueType="number"
                            formatOptions={{
                                suffix: ' %',
                                maximumFractionDigits: 2,
                            }}
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsLifeExpectancyLabel}
                            value={databankResponse?.world_bank_life_expectancy}
                            valueType="number"
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsLiteracyLabel}
                            value={databankResponse?.world_bank_literacy_rate}
                            valueType="number"
                            formatOptions={{
                                suffix: ' %',
                                maximumFractionDigits: 2,
                            }}
                        />
                        <DataDisplay
                            label={strings.countryIndicatorsGenderInequalityIndexLabel}
                            value={databankResponse?.hdr_gii}
                            valueType="number"
                        />
                    </DataDisplayList>
                </Section>
            )}
            {isDefined(databankResponse) && (
                <ListView
                    layout="grid"
                    spacing="xl"
                    layoutOptions={{ minColumnSize: 'lg' }}
                >
                    <PopulationMap
                        data={databankResponse.wb_population}
                    />
                    <ClimateChart
                        data={databankResponse.key_climate}
                    />
                </ListView>
            )}
            {isDefined(databankResponse) && isDefined(databankResponse.acaps) && (
                <CountrySeasonalCalendar
                    acapsEvents={databankResponse?.acaps}
                />
            )}
        </TabPage>
    );
}

Component.displayName = 'CountryProfileOverview';
