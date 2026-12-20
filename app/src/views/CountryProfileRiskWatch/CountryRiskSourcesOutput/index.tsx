import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    SourceDisplay,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import Link from '#components/next/Link';

import i18n from './i18n.json';

function CountryRiskSourcesOutput() {
    const strings = useTranslation(i18n);

    const riskByMonthSources = [
        {
            key: 'inform',
            link: 'https://drmkc.jrc.ec.europa.eu/inform-index/INFORM-Risk',
            label: strings.inform,
            description: strings.sourceINFORM,
        },
        {
            key: 'undrr',
            link: 'https://www.undrr.org/',
            label: strings.undrr,
            description: strings.sourceUNDRR,
        },
        {
            key: 'idmc',
            link: 'https://www.internal-displacement.org/',
            label: strings.idmc,
            description: strings.sourceIDMC,
        },
        {
            key: 'ipc',
            link: 'https://www.ipcinfo.org/',
            label: strings.ipc,
            description: strings.sourceIPC,
        },
    ];

    return (
        <SourceDisplay>
            <ListView
                layout="block"
                spacing="3xs"
            >
                {riskByMonthSources.map((source) => (
                    <Text key={source.key}>
                        {resolveToComponent(
                            source.description,
                            {
                                link: (
                                    <Link
                                        href={source.link}
                                        external
                                        variant="underline"
                                    >
                                        {source.label}
                                    </Link>
                                ),
                            },
                        )}
                    </Text>
                ))}
            </ListView>
        </SourceDisplay>
    );
}

export default CountryRiskSourcesOutput;
