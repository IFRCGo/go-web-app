import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    Description,
} from '@ifrc-go/ui/next';

import Link from '#components/next/Link';

import i18n from './i18n.json';

interface Props {
    countryName?: string;
    emergencyId?: number;
    emergencyName: string | null | undefined;
    appealDocumentURL: string;
    extract: string | null | undefined;
    operationStartDate: string | null | undefined;
}

function Extract(props: Props) {
    const {
        countryName,
        emergencyId,
        emergencyName,
        appealDocumentURL,
        extract,
        operationStartDate,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <Card
            heading={countryName}
            withCompactHeading
            description={(
                <Link
                    to="emergencyOverview"
                    urlParams={{ emergencyId }}
                    variant="underline"
                    withLinkIcon
                >
                    {emergencyName}
                </Link>
            )}
            actions={(
                <Link
                    href={appealDocumentURL}
                    variant="primary"
                    external
                >
                    {strings.opsLearningSourcesExtractSource}
                </Link>
            )}
            footer={(
                <DataDisplay
                    label={strings.opsLearningSourcesExtractDateOfOperation}
                    value={operationStartDate}
                    valueType="date"
                    variant="strong-value"
                />
            )}
        >
            <Description>{extract}</Description>
        </Card>
    );
}

export default Extract;
