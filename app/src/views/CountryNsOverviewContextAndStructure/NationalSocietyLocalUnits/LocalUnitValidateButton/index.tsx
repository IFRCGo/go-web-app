import { useTranslation } from '@ifrc-go/ui/hooks';
import { Button } from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import {
    EXTERNALLY_MANAGED,
    VALIDATED,
} from '../common';

import i18n from './i18n.json';

interface Props {
    status: number | undefined;
    onClick: () => void;
    hasValidatePermission: boolean;
}
function LocalUnitValidateButton(props: Props) {
    const {
        status,
        onClick,
        hasValidatePermission,
    } = props;

    const strings = useTranslation(i18n);

    if (isNotDefined(status)) {
        return null;
    }

    const isValidated = status === VALIDATED || status === EXTERNALLY_MANAGED;

    if (isValidated || !hasValidatePermission) {
        return null;
    }

    return (
        <Button
            name={undefined}
            onClick={onClick}
        >
            {strings.localUnitReviewButtonLabel}
        </Button>
    );
}

export default LocalUnitValidateButton;
