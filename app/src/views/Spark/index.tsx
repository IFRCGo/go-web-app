import { Section } from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import SparkEmbed from '#components/domain/SparkEmbed';
import Page from '#components/next/Page';
import { powerBiReportId1 } from '#config';
import { useRequest } from '#utils/restRequest';

// Backend returns snake_case keys
type BackendPowerBiAuth = {
    embed_url: string;
    embed_token: string;
    report_id?: string;
    expires_at?: string; // new field for expiry (ISO string)
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const {
        response: authRaw,
        pending,
        error,
    } = useRequest({
        skip: !powerBiReportId1,
        url: '/api/v2/auth-power-bi/',
        preserveResponse: true,
        query: powerBiReportId1 ? ({
            report_id: powerBiReportId1,
        }) : undefined,
    });

    // FIXME: the typings should be generated in the server
    const auth = authRaw as BackendPowerBiAuth | undefined;
    const embedUrl = auth?.embed_url;
    const accessToken = auth?.embed_token;
    const reportId = auth?.report_id;

    const isValidEmbedUrl = isTruthyString(embedUrl) && embedUrl.length >= 12;

    return (
        <Page
            // FIXME: use strings
            title="SPARK"
            // FIXME: use strings
            heading="SPARK"
        >
            <Section
                pending={pending}
                errored={isDefined(error)}
                empty={isNotDefined(powerBiReportId1)
                    || !isValidEmbedUrl
                    || isNotDefined(accessToken)}
                messages={{
                    errored: error?.value.messageForNotification,
                    // FIXME: use strings
                    empty: 'The dashboard is temporarily unavailable. Please try again later!',
                }}
            >
                {isValidEmbedUrl && isDefined(accessToken) && (
                    <SparkEmbed
                        embedUrl={embedUrl}
                        accessToken={accessToken}
                        reportId={reportId}
                    />
                )}
            </Section>
        </Page>
    );
}

Component.displayName = 'Spark';
