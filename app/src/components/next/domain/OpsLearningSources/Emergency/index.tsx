import { Card } from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';

interface Props {
    emergencyId: number | null | undefined;
    emergencyName: string | null | undefined;
    appealDocumentURL: string | null | undefined;
    appealDocumentName: string | null | undefined;
}

function Emergency(props: Props) {
    const {
        emergencyId,
        emergencyName,
        appealDocumentURL,
        appealDocumentName,
    } = props;

    return (
        <Card layout="grid">
            <Link
                to="emergencyOverview"
                urlParams={{ emergencyId }}
                variant="underline"
            >
                {emergencyName}
            </Link>
            {isDefined(appealDocumentURL) && (
                <Link
                    href={appealDocumentURL}
                    external
                    download
                >
                    {appealDocumentName}
                </Link>
            )}
        </Card>
    );
}

export default Emergency;
