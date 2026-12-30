import { useCallback } from 'react';
import { CopyLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    DataDisplay,
    DataDisplayList,
    Description,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import useAlert from '#hooks/useAlert';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

interface Props {
    data: GoApiResponse<'/api/v2/external-token/{id}/'> | undefined;
}

function TokenDetails(props: Props) {
    const { data } = props;

    const alert = useAlert();
    const strings = useTranslation(i18n);

    const handleCopyButtonClick = useCallback(
        (token: string | null | undefined) => {
            if (isDefined(token)) {
                window.navigator.clipboard.writeText(token);
                alert.show(strings.copySuccessMessage);
            }
        },
        [alert, strings],
    );

    return (
        <Card
            heading={data?.title}
            withCompactHeading
            withoutHeaderBorder
            actions={isDefined(data?.token) && (
                <Button
                    name={data.token}
                    variant="icon"
                    ariaLabel={strings.copyButtonLabel}
                    onClick={handleCopyButtonClick}
                >
                    <CopyLineIcon />
                </Button>
            )}
        >
            <DataDisplayList
                variant="plain"
                textSize="sm"
                spacing="3xs"
            >
                <DataDisplay
                    label={strings.createdAtLabel}
                    value={data?.created_at}
                    valueType="date"
                />
                <DataDisplay
                    label={strings.expiresOnLabel}
                    value={data?.expire_timestamp}
                    valueType="date"
                />
            </DataDisplayList>
            {isDefined(data?.token) && (
                <Description
                    textSize="sm"
                    variant="light"
                >
                    {data.token}
                </Description>
            )}
        </Card>
    );
}

export default TokenDetails;
