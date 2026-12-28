import { useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    FilterBar,
    Section,
    SourceDisplay,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
    mapToList,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useFilterState from '#hooks/useFilterState';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import DocumentListCard from './DocumentListCard';

import i18n from './i18n.json';

function NationalSocietyKeyDocuments() {
    const strings = useTranslation(i18n);

    const { countryId, countryResponse } = useOutletContext<CountryOutletContext>();
    const {
        filter,
        rawFilter,
        filtered,
        setFilterField,
    } = useFilterState<{
        searchText?: string,
        startDateAfter?: string,
        startDateBefore?: string,
    }>({
        filter: {},
    });
    const {
        response: documentsResponse,
        pending: documentResponsePending,
        error: documentResponseError,
    } = useRequest({
        url: '/api/v2/country-document/',
        skip: isNotDefined(countryId),
        query: {
            country: isDefined(countryId) ? Number(countryId) : undefined,
            search: filter.searchText,
            year__gte: filter.startDateAfter,
            year__lte: filter.startDateBefore,
            ordering: '-year',
        },
        preserveResponse: true,
    });

    const groupedDocumentsByType = (
        listToGroupList(
            documentsResponse?.results,
            (item) => item.document_type,
            (item) => item,
        )
    );

    const groupedDocumentsList = mapToList(
        groupedDocumentsByType,
        (documents, documentType) => ({ label: documentType, documents }),
    );

    const handleSearchTextChange = useCallback(
        (value: string | undefined) => setFilterField(value, 'searchText'),
        [setFilterField],
    );

    return (
        <Section
            heading={strings.nSSocietyKeyDocumentsTitle}
            filterBar={(
                <FilterBar
                    searchText={rawFilter.searchText}
                    onSearchTextChange={handleSearchTextChange}
                >
                    <DateInput
                        name="startDateAfter"
                        label={strings.keyDocumentsStartDateLabel}
                        onChange={setFilterField}
                        value={rawFilter.startDateAfter}
                    />
                    <DateInput
                        name="startDateBefore"
                        label={strings.keyDocumentsEndDateLabel}
                        onChange={setFilterField}
                        value={rawFilter.startDateBefore}
                    />
                </FilterBar>
            )}
            footerActions={isDefined(groupedDocumentsList)
                && groupedDocumentsList.length > 0
                && isDefined(countryResponse?.fdrs) ? (
                    <SourceDisplay>
                        <Link
                            href={`https://data.ifrc.org/fdrs/national-society/${countryResponse.fdrs}`}
                            external
                            variant="underline"
                        >
                            {resolveToString(
                                strings.sourceFDRS,
                                { nationalSociety: countryResponse.society_name },
                            )}
                        </Link>
                    </SourceDisplay>
                ) : undefined}
            pending={documentResponsePending}
            errored={isDefined(documentResponseError)}
            filtered={filtered}
            empty={isNotDefined(documentsResponse) || documentsResponse.results.length === 0}
            layout="grid"
            layoutOptions={{
                numPreferredColumns: 3,
                minColumnSize: 'md',
            }}
        >
            {groupedDocumentsList?.map((groupedDocuments) => (
                <DocumentListCard
                    key={groupedDocuments.label}
                    label={groupedDocuments.label}
                    documents={groupedDocuments.documents}
                />
            ))}
        </Section>
    );
}

export default NationalSocietyKeyDocuments;
