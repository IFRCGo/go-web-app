import {
    isFalsyString,
    isNotDefined,
} from '@togglecorp/fujs';
import { type ContextInterface } from '@togglecorp/toggle-request';

import { resolveUrl } from '../resolveUrl';

const CONTENT_TYPE_JSON = 'application/json';

type ResponseError = {
    status: number;
    responseText: string;
}

export interface TransformedError {
    value: {
        messageForNotification: string,
    };
    status: number | undefined;
    debugMessage: string;
}

export type AdditionalOptions = object;

type NrwContextInterface = ContextInterface<
    unknown,
    ResponseError,
    TransformedError,
    AdditionalOptions
>;

const isSuccessfulStatus = (status: number): boolean => status >= 200 && status < 300;

const isContentTypeJson = (res: Response): boolean => {
    const contentTypeHeaders = res.headers.get('content-type');

    if (isNotDefined(contentTypeHeaders)) {
        return false;
    }

    const mediaTypes = contentTypeHeaders.split('; ');

    return mediaTypes[0]?.toLowerCase() === CONTENT_TYPE_JSON;
};

const transformOptions: NrwContextInterface['transformOptions'] = (_, requestOptions) => ({
    ...requestOptions,
    method: requestOptions.method ?? 'GET',
    headers: {
        Accept: CONTENT_TYPE_JSON,
        ...requestOptions.headers,
    },
    body: undefined,
});

const transformResponse: NrwContextInterface['transformResponse'] = async (res) => {
    const resText = await res.text();

    if (!isSuccessfulStatus(res.status)) {
        return {
            status: res.status,
            responseText: resText,
        };
    }

    return isContentTypeJson(res) ? JSON.parse(resText) : resText;
};

const transformError: NrwContextInterface['transformError'] = (responseError, url) => {
    if (responseError === 'network' || responseError === 'parse') {
        return {
            value: {
                messageForNotification: responseError === 'network'
                    ? 'Cannot connect with the server! Please, make sure you have an active internet connection and try again!'
                    : 'There was a problem parsing the response from server',
            },
            status: undefined,
            debugMessage: JSON.stringify({ url, error: responseError }),
        };
    }

    return {
        value: {
            messageForNotification: responseError.status >= 500
                ? 'Internal server error!'
                : 'Failed to load data',
        },
        status: responseError.status,
        debugMessage: JSON.stringify({
            url,
            status: responseError.status,
            responseText: responseError.responseText,
        }),
    };
};

export function createNrwRequestContext(apiEndpoint: string): NrwContextInterface {
    return {
        transformUrl: (url) => (isFalsyString(url) ? '' : resolveUrl(apiEndpoint, url)),
        transformOptions,
        transformResponse,
        transformError,
    };
}
