import { useMemo } from 'react';
import {
    Legend,
    ListView,
    Switch,
} from '@ifrc-go/ui/next';

import useSetFieldValue from '#hooks/useSetFieldValue';
import {
    COLOR_DARK_GREY,
    COLOR_GREEN,
    COLOR_ORANGE,
    COLOR_RED,
} from '#utils/constants';

import { type RiskLayerSeverity } from '../utils';

export interface LayerOptionsValue {
    showStormPosition: boolean;
    showForecastUncertainty: boolean;
    showTrackLine: boolean;
    showExposedArea: boolean;
}

interface SeverityLegendItem {
    severity: RiskLayerSeverity;
    label: string;
    color: string;
}

function severitySelector(item: SeverityLegendItem) {
    return item.severity;
}
function labelSelector(item: SeverityLegendItem) {
    return item.label;
}
function colorSelector(item: SeverityLegendItem) {
    return item.color;
}

interface Props {
    value: LayerOptionsValue;
    onChange: React.Dispatch<React.SetStateAction<LayerOptionsValue>>;

    exposureAreaControlHidden?: boolean;
}

function LayerOptions(props: Props) {
    const {
        exposureAreaControlHidden,
        value,
        onChange,
    } = props;

    const setFieldValue = useSetFieldValue(onChange);

    // FIXME: use strings
    // FIXME: These are hard-coded for Gdacs source.
    // Currently we are only showing severity control for Gdacs
    const severityLegendItems = useMemo<SeverityLegendItem[]>(() => ([
        {
            severity: 'green',
            label: '60 km/h',
            color: COLOR_GREEN,
        },
        {
            severity: 'orange',
            label: '90 km/h',
            color: COLOR_ORANGE,
        },
        {
            severity: 'red',
            label: '120 km/h',
            color: COLOR_RED,
        },
        {
            severity: 'unknown',
            label: 'Unknown',
            color: COLOR_DARK_GREY,
        },
    ]), []);

    // NOTE: each switch is a block of the contrast surface, as the event's figures
    // above them, with the same gap
    return (
        <ListView
            layout="block"
            spacing="2xs"
        >
            <Switch
                // FIXME: use strings
                label="Position of storm"
                name="showStormPosition"
                value={value.showStormPosition}
                onChange={setFieldValue}
                surface="contrast"
            />
            {!exposureAreaControlHidden && (
                <Switch
                    // FIXME: use strings
                    label="Exposed area to tropical storm or cyclone strength wind"
                    name="showExposedArea"
                    value={value.showExposedArea}
                    onChange={setFieldValue}
                    surface="contrast"
                    description={value.showExposedArea && (
                        <Legend
                            // FIXME: use strings
                            label="Severity"
                            items={severityLegendItems}
                            keySelector={severitySelector}
                            labelSelector={labelSelector}
                            colorSelector={colorSelector}
                        />
                    )}
                />
            )}
            <Switch
                // FIXME: use strings
                label="Storm track"
                name="showTrackLine"
                value={value.showTrackLine}
                onChange={setFieldValue}
                surface="contrast"
            />
            <Switch
                // FIXME: use strings
                label="Forecast uncertainty"
                name="showForecastUncertainty"
                value={value.showForecastUncertainty}
                onChange={setFieldValue}
                surface="contrast"
            />
        </ListView>
    );
}

export default LayerOptions;
