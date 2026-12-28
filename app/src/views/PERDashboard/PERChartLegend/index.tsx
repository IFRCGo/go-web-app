import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    LegendItem,
    RadioInput,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import i18n from './i18n.json';

interface LegendItemData {
    /** Identifies the item. It is used for the active state and returned on click */
    label: string;
    /** Text shown to the user. Falls back to `label` */
    displayLabel?: string;
    color: string;
}

interface Props<ITEM extends LegendItemData> {
    data: ITEM[];
    /** Called with the chosen item, and with the active item when it is chosen again */
    onClick?: (item: ITEM) => void;
    /** Label of the active item */
    activeIndex?: string | number | null;
}

const legendKeySelector = (item: LegendItemData) => item.label;
const legendLabelSelector = (item: LegendItemData) => (
    <LegendItem
        color={item.color}
        label={item.displayLabel ?? item.label}
    />
);

// NOTE: the legend is also the keyboard way to filter by the items of charts drawn on a canvas
function PERChartLegend<ITEM extends LegendItemData>(props: Props<ITEM>) {
    const strings = useTranslation(i18n);
    const {
        data,
        onClick,
        activeIndex = null,
    } = props;

    const activeItem = data.find((item) => item.label === activeIndex);

    const handleChange = useCallback(
        (label: string | undefined) => {
            // NOTE: choosing the active item again clears it, as the callers toggle the filter
            const item = isDefined(label)
                ? data.find((dataItem) => dataItem.label === label)
                : activeItem;
            if (isDefined(item)) {
                onClick?.(item);
            }
        },
        [data, activeItem, onClick],
    );

    return (
        <RadioInput
            name={undefined}
            ariaLabel={strings.legendContainerLabel}
            options={data}
            keySelector={legendKeySelector}
            labelSelector={legendLabelSelector}
            value={activeItem?.label}
            onChange={handleChange}
            withDeselect
            variant="chip"
        />
    );
}

export default PERChartLegend;
