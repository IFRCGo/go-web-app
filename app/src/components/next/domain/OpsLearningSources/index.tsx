import { CopyLineIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
    Pagination,
    Section,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import useFilterState from '#hooks/useFilterState';
import { useRequest } from '#utils/restRequest';

import AllExtractsDialog from './AllExtractsDialog';
import Emergency from './Emergency';

import i18n from './i18n.json';

const PAGE_SIZE = 10;

interface Props {
    summaryType: 'sector' | 'component' | 'insight';
    summaryId: number;
}

/**
 * The appeal documents an operational learning summary is based on, with all
 * its extracts in a dialog
 */
function OpsLearningSources(props: Props) {
    const {
        summaryId,
        summaryType,
    } = props;

    const strings = useTranslation(i18n);

    const [showExtractsDialog, {
        setTrue: setShowExtractsDialogTrue,
        setFalse: setShowExtractsDialogFalse,
    }] = useBooleanState(false);

    const {
        page: appealDocumentActivePage,
        setPage: setAppealDocumentActivePage,
        limit: appealDocumentLimit,
        offset: appealDocumentOffset,
    } = useFilterState<object>({
        filter: {},
        pageSize: PAGE_SIZE,
    });

    const {
        pending: appealDocumentPending,
        response: appealDocumentResponse,
        error: appealDocumentError,
    } = useRequest({
        url: '/api/v2/appeal_document/',
        query: {
            insight_component_id: summaryType === 'component' ? summaryId : undefined,
            insight_sector_id: summaryType === 'sector' ? summaryId : undefined,
            insight_id: summaryType === 'insight' ? summaryId : undefined,
            limit: appealDocumentLimit,
            offset: appealDocumentOffset,
        },
        preserveResponse: true,
    });

    const appealDocuments = appealDocumentResponse?.results ?? [];

    return (
        <>
            <Section
                surface="contrast"
                withCompactMessage
                footerActions={(
                    <>
                        <Pagination
                            activePage={appealDocumentActivePage}
                            onActivePageChange={setAppealDocumentActivePage}
                            numItems={appealDocumentResponse?.count ?? 0}
                            numItemsPerPage={appealDocumentLimit}
                        />
                        <Button
                            name={undefined}
                            before={<CopyLineIcon />}
                            onClick={setShowExtractsDialogTrue}
                        >
                            {strings.opsLearningSourcesViewAllExtracts}
                        </Button>
                    </>
                )}
                empty={appealDocuments.length === 0}
                errored={isDefined(appealDocumentError)}
                pending={appealDocumentPending}
                messages={{ empty: strings.opsLearningSourcesNoSources }}
            >
                <ListView
                    layout="block"
                    spacing="sm"
                >
                    {appealDocuments.map((appealDocument) => (
                        <Emergency
                            key={appealDocument.id}
                            emergencyId={appealDocument.appeal.event?.id}
                            emergencyName={appealDocument.appeal.event?.name}
                            appealDocumentURL={appealDocument.document_url}
                            appealDocumentName={appealDocument.name}
                        />
                    ))}
                </ListView>
            </Section>
            {showExtractsDialog && (
                <AllExtractsDialog
                    summaryType={summaryType}
                    summaryId={summaryId}
                    onClose={setShowExtractsDialogFalse}
                />
            )}
        </>
    );
}

export default OpsLearningSources;
