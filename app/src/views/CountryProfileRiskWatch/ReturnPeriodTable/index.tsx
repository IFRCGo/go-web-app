import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createNumberColumn,
    createStringColumn,
    FilterBar,
    Section,
    SelectInput,
    SourceDisplay,
    Table,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
    unique,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import type {
    components,
    paths,
} from '#generated/riskTypes';
import useInputState from '#hooks/useInputState';

import i18n from './i18n.json';

type GetCountryRisk = paths['/api/v1/country-seasonal/']['get'];
type CountryRiskResponse = GetCountryRisk['responses']['200']['content']['application/json'];
type HazardType = components<'read'>['schemas']['CommonHazardTypeEnumKey'];
interface HazardTypeOption {
    hazard_type: HazardType;
    hazard_type_display: string;
}
interface TransformedReturnPeriodData {
    frequencyDisplay: string;
    displacement: number | undefined;
    exposure: number | undefined;
    economicLosses: number | undefined;
}

function hazardTypeKeySelector(option: HazardTypeOption) {
    return option.hazard_type;
}
function hazardTypeLabelSelector(option: HazardTypeOption) {
    return option.hazard_type_display;
}
function returnPeriodKeySelector(option: TransformedReturnPeriodData) {
    return option.frequencyDisplay;
}

interface Props {
    data: CountryRiskResponse[number]['return_period_data'] | undefined;
}

function ReturnPeriodTable(props: Props) {
    const { data } = props;
    const strings = useTranslation(i18n);

    const [hazardType, setHazardType] = useInputState<HazardType>('FL');
    const hazardOptions = useMemo(
        () => (
            unique(
                data?.map(
                    (datum) => {
                        // FIXME: Update isFalsyString to Exclude empty string
                        // FIXME: Also fix this in server
                        if (isFalsyString(datum.hazard_type)) {
                            return undefined;
                        }

                        return {
                            hazard_type: datum.hazard_type,
                            hazard_type_display: datum.hazard_type_display,
                        };
                    },
                ).filter(isDefined) ?? [],
                (datum) => datum.hazard_type_display,
            )
        ),
        [data],
    );

    const columns = useMemo(
        () => ([
            createStringColumn<TransformedReturnPeriodData, string | number>(
                'frequency',
                strings.returnPeriodTableReturnPeriodTitle,
                (item) => item.frequencyDisplay,
                { stretch: true },
            ),
            createNumberColumn<TransformedReturnPeriodData, string | number>(
                'numRiskOfDisplacement',
                strings.returnPeriodTableDisplacementTitle,
                (item) => item.displacement,
                {
                    info: resolveToComponent(
                        strings.returnPeriodTableDisplacementDescription,
                        {
                            source: (
                                <Link
                                    href="https://www.internal-displacement.org/database/global-displacement-risk-model"
                                    external
                                >
                                    {strings.returnPeriodTableDisplacementSource}
                                </Link>
                            ),
                        },
                    ),
                    formatOptions: { maximumFractionDigits: 0 },
                    width: 'sm',
                },
            ),
            createNumberColumn<TransformedReturnPeriodData, string | number>(
                'economicLosses',
                strings.returnPeriodTableEconomicLossesTitle,
                (item) => item.economicLosses,
                {
                    info: resolveToComponent(
                        strings.returnPeriodTableEconomicLossesDescription,
                        {
                            source: (
                                <Link
                                    href="https://www.gfdrr.org/en/disaster-risk-country-profiles"
                                    external
                                >
                                    {strings.returnPeriodTableEconomicLossesSource}
                                </Link>
                            ),
                        },
                    ),
                    width: 'sm',
                },
            ),
        ]),
        [
            strings.returnPeriodTableReturnPeriodTitle,
            strings.returnPeriodTableEconomicLossesTitle,
            strings.returnPeriodTableEconomicLossesDescription,
            strings.returnPeriodTableDisplacementDescription,
            strings.returnPeriodTableDisplacementSource,
            strings.returnPeriodTableEconomicLossesSource,
            strings.returnPeriodTableDisplacementTitle,
        ],
    );

    const transformedReturnPeriods = useMemo<TransformedReturnPeriodData[]>(
        () => {
            const value = data?.find(
                (d) => d.hazard_type === hazardType,
            );

            return [
                {
                    frequencyDisplay: '1-in-20-year event',
                    displacement: value?.twenty_years?.population_displacement,
                    economicLosses: value?.twenty_years?.economic_loss,
                    exposure: value?.twenty_years?.economic_loss,
                },
                {
                    frequencyDisplay: '1-in-50-year event',
                    displacement: value?.fifty_years?.population_displacement,
                    economicLosses: value?.fifty_years?.economic_loss,
                    exposure: value?.fifty_years?.population_exposure,
                },
                {
                    frequencyDisplay: '1-in-100-year event',
                    displacement: value?.hundred_years?.population_displacement,
                    economicLosses: value?.hundred_years?.economic_loss,
                    exposure: value?.hundred_years?.population_exposure,
                },
                {
                    frequencyDisplay: '1-in-250-year event',
                    displacement: value?.two_hundred_fifty_years?.population_displacement,
                    economicLosses: value?.two_hundred_fifty_years?.economic_loss,
                    exposure: value?.two_hundred_fifty_years?.population_exposure,
                },
                {
                    frequencyDisplay: '1-in-500-year event',
                    displacement: value?.five_hundred_years?.population_displacement,
                    economicLosses: value?.five_hundred_years?.economic_loss,
                    exposure: value?.five_hundred_years?.population_exposure,
                },
            ];
        },
        [data, hazardType],
    );

    return (
        <Section
            heading={strings.returnPeriodTableHeading}
            footerActions={(
                <SourceDisplay>
                    {strings.returnPeriodIfrcMontandon}
                </SourceDisplay>
            )}
            filterBar={(
                <FilterBar>
                    <SelectInput
                        name={undefined}
                        ariaLabel={strings.returnPeriodHazardTypeLabel}
                        options={hazardOptions}
                        keySelector={hazardTypeKeySelector}
                        labelSelector={hazardTypeLabelSelector}
                        value={hazardType}
                        onChange={setHazardType}
                        withoutClearButton
                    />
                </FilterBar>
            )}
        >
            <Table
                caption={strings.returnPeriodTableHeading}
                data={transformedReturnPeriods}
                columns={columns}
                keySelector={returnPeriodKeySelector}
            />
        </Section>
    );
}

export default ReturnPeriodTable;
