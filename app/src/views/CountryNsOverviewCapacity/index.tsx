import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    DataDisplayList,
    LastUpdated,
    Section,
    TabPage,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import CountryNsCapacityStrengthening from './CountryNsCapacityStrengthening';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { countryId } = useOutletContext<CountryOutletContext>();

    const strings = useTranslation(i18n);

    const {
        pending: countryPerProcessStatusPending,
        response: countryPerProcessStatusResponse,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/public-per-process-status/',
        query: {
            country: isDefined(countryId) ? [Number(countryId)] : undefined,
            limit: 9999,
        },
    });

    const hasPer = isDefined(countryPerProcessStatusResponse)
        && isDefined(countryPerProcessStatusResponse.results)
        && countryPerProcessStatusResponse.results.length > 0;

    return (
        <TabPage actions={<WikiLink pathName="user_guide/Country_Pages#capacity" />}>
            <Section
                description={strings.nSOverviewCapacityDescription}
                withCenteredHeader
                actions={(
                    <Link
                        href="https://www.ifrc.org/evaluations/"
                        external
                        variant="primary"
                    >
                        {strings.nsOverviewCapacityLink}
                    </Link>
                )}
            />
            {/* Data is currently under review, it will be include in the next version */}
            {/* Hide this section */}
            {/* {countryResponse?.region === REGION_ASIA && (
                <CountryNsOrganisationalCapacity />
            )} */}
            <CountryNsCapacityStrengthening />
            <Section
                heading={strings.nsPreparednessHeading}
                description={strings.nsPreparednessDescription}
                pending={countryPerProcessStatusPending}
                empty={!hasPer}
                actions={(
                    <Link
                        to="newPerOverviewForm"
                        variant="text"
                        withLinkIcon
                    >
                        {strings.perStartPerProcess}
                    </Link>
                )}
                footerActions={(
                    <DataDisplay
                        label={strings.moreDetails}
                        variant="plain"
                        value={(
                            <Link
                                to="preparednessLayout"
                                variant="underline"
                                withLinkIcon
                            >
                                {strings.perGlobalSummary}
                            </Link>
                        )}
                    />
                )}
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 3,
                    minColumnSize: 'lg',
                }}
            >
                {countryPerProcessStatusResponse?.results?.map(
                    (perProcess) => (
                        <Card
                            key={perProcess.id}
                            heading={resolveToString(
                                strings.perCycleHeading,
                                {
                                    cycle: perProcess.assessment_number,
                                    countryName: perProcess.country_details.name,
                                },
                            )}
                            description={<LastUpdated date={perProcess.updated_at} />}
                            withCompactHeading
                            actions={(
                                <Link
                                    to="countryPreparedness"
                                    urlParams={{
                                        countryId,
                                        perId: perProcess.id,
                                    }}
                                    variant="secondary"
                                >
                                    {strings.perViewLink}
                                </Link>
                            )}
                            footer={(
                                <DataDisplayList variant="strong-value">
                                    <DataDisplay
                                        label={strings.perTypeOfAssessmentLabel}
                                        value={perProcess.type_of_assessment_details?.name}
                                        valueType="text"
                                        layout="block"
                                    />
                                    <DataDisplay
                                        label={strings.perFocalPointLabel}
                                        value={[
                                            perProcess.ns_focal_point_name,
                                            perProcess.ns_focal_point_email,
                                        ].filter(isTruthyString).join(', ')}
                                        valueType="text"
                                        layout="block"
                                    />
                                </DataDisplayList>
                            )}
                            withSeparatedFooter
                            layout="grid"
                            layoutOptions={{ minColumnSize: 'xs' }}
                        >
                            <DataDisplay
                                value={perProcess.phase_display}
                                valueType="text"
                                description={strings.perPhaseLabel}
                                layout="block"
                                variant="strong-value"
                            />
                            <DataDisplay
                                value={perProcess.date_of_assessment}
                                valueType="text"
                                description={strings.perAssessmentDateLabel}
                                layout="block"
                                variant="strong-value"
                            />
                        </Card>
                    ),
                )}
            </Section>
        </TabPage>
    );
}

Component.displayName = 'CountryNsOverviewCapacity';
