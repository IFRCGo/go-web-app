import {
    CheckboxCircleLineIcon,
    CloseCircleLineIcon,
} from '@ifrc-go/icons';
import {
    ListView,
    Text,
    type TextProps,
} from '@ifrc-go/ui/next';

import {
    ERU_READINESS_CAN_CONTRIBUTE,
    ERU_READINESS_NO_CAPACITY,
    ERU_READINESS_READY,
} from '#utils/constants';

interface Props {
    readinessType: number | undefined;
    label?: React.ReactNode;
}

function getReadinessIconLook(readinessType: number | undefined): Pick<TextProps, 'status' | 'variant'> {
    if (readinessType === ERU_READINESS_NO_CAPACITY) {
        return { status: 'negative' };
    }
    if (readinessType === ERU_READINESS_CAN_CONTRIBUTE) {
        return { status: 'warning' };
    }
    if (readinessType === ERU_READINESS_READY) {
        return { status: 'positive' };
    }
    return { variant: 'light' };
}

function ReadinessIcon(props: Props) {
    const {
        readinessType,
        label,
    } = props;

    const { status, variant } = getReadinessIconLook(readinessType);

    return (
        <ListView
            layout="block"
            spacing="none"
        >
            <Text
                status={status}
                variant={variant}
                textSize="2xl"
            >
                {readinessType === ERU_READINESS_NO_CAPACITY
                    ? <CloseCircleLineIcon />
                    : <CheckboxCircleLineIcon />}
            </Text>
            <Text>
                {label}
            </Text>
        </ListView>
    );
}

export default ReadinessIcon;
