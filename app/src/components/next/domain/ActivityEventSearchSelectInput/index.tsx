import { useState } from 'react';
import { useDebouncedValue } from '@ifrc-go/ui/hooks';
import { SearchSelectInput } from '@ifrc-go/ui/next';

import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import { type DomainSearchSelectInputProps } from '../types';

type GetEventResponse = GoApiResponse<'/api/v2/event/response-activity/'>;
export type EventItem = Pick<NonNullable<GetEventResponse['results']>[number], 'id' | 'name' | 'dtype'>;

function keySelector(event: EventItem) {
    return event.id;
}
function labelSelector(event: EventItem) {
    return event.name ?? '???';
}

type Props<NAME> = DomainSearchSelectInputProps<NAME, EventItem, number>;

/** A select that searches the emergencies open for 3W response activities */
function ActivityEventSearchSelectInput<const NAME>(props: Props<NAME>) {
    const [opened, setOpened] = useState(false);
    const [searchText, setSearchText] = useState<string | undefined>('');
    const debouncedSearchText = useDebouncedValue(searchText);

    const {
        pending,
        error,
        response,
    } = useRequest({
        skip: !opened,
        url: '/api/v2/event/response-activity/',
        query: {
            search: debouncedSearchText,
            limit: 20,
        },
        preserveResponse: true,
    });

    return (
        <SearchSelectInput
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
            keySelector={keySelector}
            labelSelector={labelSelector}
            onSearchValueChange={setSearchText}
            searchOptions={response?.results}
            optionsPending={pending}
            optionsErrored={!!error}
            totalOptionsCount={response?.count ?? 0}
            onShowDropdownChange={setOpened}
        />
    );
}

export default ActivityEventSearchSelectInput;
