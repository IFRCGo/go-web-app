import { type DeepNevaRemove } from '@ifrc-go/ui/utils';
import {
    type RequestOptions,
    type useRequest,
} from '@togglecorp/toggle-request';

import {
    type AdditionalOptions,
    type TransformedError,
} from './nrw';

// NOTE: The NRW API is read-only for this package, so only GET requests are typed.

type ResolveResponseContent<RESPONSES> = (
    RESPONSES extends { 200 : { content: { 'application/json': infer Response } } }
        ? DeepNevaRemove<Response>
        : unknown
);

type ResolvePath<PARAMETERS> = (
    PARAMETERS extends { path: infer Path }
        ? Path
        : unknown
);

type ResolveQuery<PARAMETERS> = (
    PARAMETERS extends { query?: infer Query }
        ? Query
        : unknown
);

export type ApiResponse<SCHEMA, URL extends keyof SCHEMA> = (
    SCHEMA[URL] extends { get: { responses: infer Responses } }
        ? ResolveResponseContent<Responses>
        : never
);

type GetOptions<SCHEMA, PATH extends keyof SCHEMA> = (
    SCHEMA[PATH] extends {
        get: {
            parameters: infer Parameters,
            responses: infer Responses,
        },
    } ? {
        url: PATH,
        method?: 'GET',
        pathVariables?: ResolvePath<Parameters>,
        query?: ResolveQuery<Parameters>,
        onSuccess?: (val: ResolveResponseContent<Responses>) => void;
        onFailure?: (val: TransformedError) => void;
    } : unknown
);

type RequestOptionsBase = Omit<
    RequestOptions<unknown, TransformedError, AdditionalOptions>,
    'url' | 'method' | 'query' | 'body' | 'other' | 'pathVariables' | 'mockResponse' | 'shouldRetry' | 'shouldPoll' | 'onSuccess' | 'onFailure'
>;

// NOTE: `url` sits outside the conditional type so that TypeScript infers PATH from it.
export type CustomRequestOptions<
    SCHEMA,
    PATH extends keyof SCHEMA,
> = { url: PATH } & RequestOptionsBase & GetOptions<SCHEMA, PATH>;

export type CustomRequestReturn<
    SCHEMA,
    PATH extends keyof SCHEMA,
> = ReturnType<typeof useRequest<
    ApiResponse<SCHEMA, PATH>,
    TransformedError,
    AdditionalOptions
>>;
