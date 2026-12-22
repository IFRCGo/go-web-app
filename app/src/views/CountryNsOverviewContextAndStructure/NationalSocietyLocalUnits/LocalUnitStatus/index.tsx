import {
    CheckboxCircleLineIcon,
    CloseCircleLineIcon,
    EditCircleLineIcon,
    LockLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Text,
    type TextProps,
    Tooltip,
} from '@ifrc-go/ui/next';

import {
    EXTERNALLY_MANAGED,
    PENDING_VALIDATION,
    UNVALIDATED,
    VALIDATED,
    type ValidationStatusKey,
} from '../common';

import i18n from './i18n.json';

function getTextLook(value: ValidationStatusKey | undefined): Pick<TextProps, 'status' | 'variant'> {
    if (value === VALIDATED) {
        return { status: 'positive' };
    }
    if (value === UNVALIDATED) {
        return { status: 'negative' };
    }
    if (value === PENDING_VALIDATION) {
        return { status: 'information' };
    }
    if (value === EXTERNALLY_MANAGED) {
        return { variant: 'light' };
    }
    return {};
}

export interface LocalUnitStatusProps {
    value: ValidationStatusKey | undefined;
    valueDisplay: string | undefined;
    compact?: boolean;
}

function LocalUnitStatus(props: LocalUnitStatusProps) {
    const {
        value,
        valueDisplay,
        compact,
    } = props;

    const strings = useTranslation(i18n);

    const textLook = getTextLook(value);

    return (
        <ListView
            spacing="xs"
            layoutOptions={{ alignItems: 'center' }}
        >
            <Text
                status={textLook.status}
                variant={textLook.variant}
            >
                {value === VALIDATED && <CheckboxCircleLineIcon />}
                {value === PENDING_VALIDATION && <EditCircleLineIcon />}
                {value === UNVALIDATED && <CloseCircleLineIcon />}
                {value === EXTERNALLY_MANAGED && <LockLineIcon />}
            </Text>
            {!compact && (
                <Text
                    status={textLook.status}
                    variant={textLook.variant}
                >
                    {valueDisplay}
                </Text>
            )}
            {compact && valueDisplay && (
                <Tooltip
                    heading={strings.localUnitStatusTooltipHeading}
                    description={valueDisplay}
                />
            )}
        </ListView>
    );
}

export default LocalUnitStatus;
