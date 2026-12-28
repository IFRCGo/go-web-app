import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import SurfaceContext, { getContrastBackground } from '#contexts/surface';
import ListLayout from '#next/base/ListLayout';
import TextLayout from '#next/base/TextLayout';
import { getBackgroundColorClassName } from '#utils/style';

import LegendItem from '../LegendItem';

import styles from './styles.module.css';

export interface Props<ITEM> {
    className?: string;
    /** A heading for the legend, such as "Hazard" */
    label?: React.ReactNode;
    items: ITEM[] | null | undefined;
    keySelector: (item: ITEM) => React.Key;
    labelSelector: (item: ITEM) => React.ReactNode;
    /** A CSS colour per item, a token or a colour from the data */
    colorSelector: (item: ITEM) => string;
    /** contrast: a band that stands out from the surface, for a legend under a chart */
    surface?: 'contrast';
    /** block: the label above the items (the default); inline: "Label:" before them, on one line */
    layout?: 'block' | 'inline';
}

/** The colours of a chart or map with what they stand for */
function Legend<ITEM>(props: Props<ITEM>) {
    const {
        className,
        label,
        items,
        keySelector,
        labelSelector,
        colorSelector,
        surface,
        layout = 'block',
    } = props;

    const { background } = useContext(SurfaceContext);

    return (
        <div
            className={_cs(
                styles.legend,
                layout === 'inline' && styles.inlineLayout,
                surface === 'contrast' && styles.withSurface,
                surface === 'contrast' && getBackgroundColorClassName(getContrastBackground(background)),
                className,
            )}
        >
            {label && (
                <TextLayout
                    as="div"
                    className={styles.label}
                    fontWeight="medium"
                    textSize="sm"
                >
                    {label}
                </TextLayout>
            )}
            <ListLayout
                wrap
                spacing="sm"
            >
                {items?.map((item) => (
                    <LegendItem
                        key={keySelector(item)}
                        color={colorSelector(item)}
                        label={labelSelector(item)}
                    />
                ))}
            </ListLayout>
        </div>
    );
}

export default Legend;
