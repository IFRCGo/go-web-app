import type { ReactNode } from 'react';
import { isNotDefined } from '@togglecorp/fujs';

import TextLayout from '#next/base/TextLayout';

export interface CellProps<T extends ReactNode>{
    className?: string;
    value: T | null | undefined;
    withLightText?: boolean;
}

function Cell<T extends ReactNode>(props: CellProps<T>) {
    const {
        className,
        value,
        withLightText,
    } = props;

    if (isNotDefined(value)) {
        return null;
    }

    return (
        <TextLayout
            as="div"
            className={className}
            textColor={withLightText ? 'light' : undefined}
        >
            {value}
        </TextLayout>
    );
}

export default Cell;
