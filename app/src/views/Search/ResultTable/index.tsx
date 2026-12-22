import { useMemo } from 'react';
import {
    Section,
    Table,
    type TableColumn,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { type GoApiResponse } from '#utils/restRequest';

import useColumns from '../useColumns';

// TODO: update typing after removal of projects
type SearchResponse = Omit<GoApiResponse<'/api/v1/search/'>, 'projects'>;

type SearchResponseKey = keyof SearchResponse;
// NOTE: We are excluding these enums as they will be handled by ResultList
type ResultKey = Exclude<SearchResponseKey, 'regions' | 'countries' | 'district_province_response'>;

interface Props {
    searchResponse: SearchResponse;
    resultKey: ResultKey;
    maxItems?: number;
    heading: React.ReactNode;
    actions: React.ReactNode;
}

function ResultTable(props: Props) {
    const {
        resultKey,
        searchResponse,
        maxItems,
        heading,
        actions,
    } = props;

    const columnMap = useColumns(searchResponse);

    // FIXME: this is not typesafe
    function isValidMapping<RESULT>(map: {
        columns: unknown,
        data: unknown,
        keySelector: unknown,
    }): map is {
        columns: TableColumn<RESULT, number>[],
        data: RESULT[],
        keySelector: (datum: RESULT) => number,
    } {
        return isDefined(map);
    }

    const mappings = columnMap[resultKey];
    const limitedData = useMemo(
        () => {
            if (isNotDefined(mappings.data)) {
                return undefined;
            }

            if (isNotDefined(maxItems) || mappings.data.length < maxItems) {
                return mappings.data;
            }

            return mappings.data.slice(0, maxItems);
        },
        [mappings.data, maxItems],
    );

    if (!isValidMapping(mappings)) {
        return null;
    }

    return (
        <Section
            heading={heading}
            actions={actions}
        >
            <Table
                data={limitedData}
                columns={mappings.columns}
                keySelector={mappings.keySelector}
            />
        </Section>
    );
}

export default ResultTable;
