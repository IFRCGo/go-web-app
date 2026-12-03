import { useRequest } from '@togglecorp/toggle-request';

import type { paths } from '../../../generated/nrwTypes';
import type {
    ApiResponse,
    CustomRequestOptions,
    CustomRequestReturn,
} from './overrideTypes';

export type NrwApiResponse<URL extends keyof paths> = ApiResponse<paths, URL>;

// FIXME: identify a way to do this without a cast
export const useNrwRequest = useRequest as <PATH extends keyof paths>(
    requestOptions: CustomRequestOptions<paths, PATH>,
) => CustomRequestReturn<paths, PATH>;
