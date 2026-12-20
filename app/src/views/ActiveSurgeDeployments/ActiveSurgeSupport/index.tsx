import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Section,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import useFilterState from '#hooks/useFilterState';
import { useRequest } from '#utils/restRequest';

import SurgeCard from './SurgeCard';

import i18n from './i18n.json';

const PAGE_SIZE = 6;

function ActiveSurgeSupport() {
    const strings = useTranslation(i18n);

    const filterState = useFilterState({
        filter: {},
        pageSize: PAGE_SIZE,
    });
    const {
        limit,
        offset,
    } = filterState;

    const {
        pending: aggregatedSurgePending,
        response: aggregatedSurgeResponse,
        error: aggregatedSurgeResponseError,
    } = useRequest({
        url: '/api/v2/aggregated-eru-and-rapid-response/',
        query: {
            limit,
            offset,
        },
        preserveResponse: true,
    });

    return (
        <Section
            heading={strings.activeSurgeSupportHeading}
            list={{
                state: filterState,
                response: aggregatedSurgeResponse,
                pending: aggregatedSurgePending,
                errored: isDefined(aggregatedSurgeResponseError),
            }}
        >
            <ListView
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 3,
                    minColumnSize: 'md',
                }}
            >
                {aggregatedSurgeResponse?.results?.map((surgeItem) => (
                    <SurgeCard
                        key={surgeItem.id}
                        emergencyId={surgeItem.id}
                        surgeItem={surgeItem}
                    />
                ))}
            </ListView>
        </Section>
    );
}

export default ActiveSurgeSupport;
