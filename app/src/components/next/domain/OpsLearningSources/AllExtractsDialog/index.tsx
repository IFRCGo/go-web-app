import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Dialog,
    ListView,
    Pagination,
    Tag,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import useCountry from '#hooks/domain/useCountry';
import useFilterState from '#hooks/useFilterState';
import { useRequest } from '#utils/restRequest';

import Extract from './Extract';

import i18n from './i18n.json';

interface Props {
    summaryType: 'sector' | 'component' | 'insight';
    summaryId: number;
    onClose: () => void;
}

const PAGE_SIZE = 25;

function AllExtractsDialog(props: Props) {
    const {
        summaryType,
        summaryId,
        onClose,
    } = props;

    const countries = useCountry();

    const strings = useTranslation(i18n);

    const {
        page: opsLearningActivePage,
        setPage: setOpsLearningActivePage,
        limit: opsLearningLimit,
        offset: opsLearningOffset,
    } = useFilterState<object>({
        filter: {},
        pageSize: PAGE_SIZE,
    });

    const {
        pending: opsLearningPending,
        response: opsLearningResponse,
        error: opsLearningError,
    } = useRequest({
        url: '/api/v2/ops-learning/',
        query: {
            insight_component_id: summaryType === 'component' ? summaryId : undefined,
            insight_sector_id: summaryType === 'sector' ? summaryId : undefined,
            insight_id: summaryType === 'insight' ? summaryId : undefined,
            limit: opsLearningLimit,
            offset: opsLearningOffset,
        },
        preserveResponse: true,
    });

    const opsLearningCount = opsLearningResponse?.count ?? 0;
    const extracts = opsLearningResponse?.results ?? [];

    return (
        <Dialog
            heading={strings.opsLearningSourcesAllExtractsHeading}
            onClose={onClose}
            size="full"
            description={(
                <Tag
                    label={resolveToString(
                        opsLearningCount > 1
                            ? strings.opsLearningSourcesAllExtractsExtractsCount
                            : strings.opsLearningSourcesAllExtractsExtractCount,
                        { count: opsLearningCount },
                    )}
                />
            )}
            footerActions={(
                <Pagination
                    activePage={opsLearningActivePage}
                    onActivePageChange={setOpsLearningActivePage}
                    numItems={opsLearningCount}
                    numItemsPerPage={opsLearningLimit}
                />
            )}
            pending={opsLearningPending}
            errored={isDefined(opsLearningError)}
            empty={extracts.length === 0}
            messages={{ empty: strings.opsLearningSourcesAllExtractsEmptyMessage }}
        >
            <ListView
                layout="block"
                spacing="sm"
            >
                {extracts.map((learning) => (
                    <Extract
                        key={learning.id}
                        countryName={countries.find(
                            (country) => country.id === learning.appeal?.country,
                        )?.name}
                        emergencyId={learning.appeal?.event_details?.id}
                        emergencyName={learning.appeal?.event_details?.name}
                        appealDocumentURL={learning.document_url}
                        extract={learning.learning_validated}
                        operationStartDate={learning.appeal?.start_date}
                    />
                ))}
            </ListView>
        </Dialog>
    );
}

export default AllExtractsDialog;
