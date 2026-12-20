import { type GoApiResponse } from '#utils/restRequest';

type GetEventResponse = GoApiResponse<'/api/v2/event/response-activity/'>;
export type EventItem = Pick<NonNullable<GetEventResponse['results']>[number], 'id' | 'name' | 'dtype'>;
