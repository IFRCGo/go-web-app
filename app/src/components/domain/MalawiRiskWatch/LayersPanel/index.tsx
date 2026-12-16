import {
    useCallback,
    useContext,
    useMemo,
} from 'react';
import {
    ArrowDownSmallFillIcon,
    ArrowUpSmallFillIcon,
} from '@ifrc-go/icons';
import {
    Button,
    ColorPreview,
    Container,
    InputLabel,
    ListView,
    RadioInput,
    SelectInput,
    Switch,
} from '@ifrc-go/ui';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    formatNumber,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import {
    DEFAULT_BUBBLE_COLOR,
    DEFAULT_GRID_COLOR,
    DEFAULT_RASTER_COLOR,
    DEFAULT_RASTER_OPACITY,
    DEFAULT_SHADE_COLOR,
    FORECAST_METRIC_KEY,
    LAYER_COLOR_RAMPS,
    type LayerColor,
    type MetricFormat,
    RASTER_OPACITY_OPTIONS,
} from '../constants';
import MalawiLayersContext, { type LayerSelection } from '../context';
import useMapDatasets, {
    getMatchingGrid,
    GRID_SHAPE_HEXAGON,
    type GridDataset,
} from '../useMapDatasets';
import { type SourceRaster } from '../useThematicLayers';
import ChipRadio from './ChipRadio';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface LayerOption {
    key: string;
    label: string;
    format: MetricFormat;
}

interface GridOption {
    key: string;
    label: string;
}

interface ColorOption {
    key: LayerColor;
    title: string;
    label: React.ReactNode;
}

function optionKeySelector(option: LayerOption) {
    return option.key;
}
function optionLabelSelector(option: LayerOption) {
    return option.label;
}
function colorKeySelector(option: ColorOption) {
    return option.key;
}
function colorLabelSelector(option: ColorOption) {
    return option.label;
}
function colorRendererParams(option: ColorOption) {
    return { title: option.title };
}
function rasterKeySelector(raster: SourceRaster) {
    return raster.key;
}
function rasterLabelSelector(raster: SourceRaster) {
    return raster.label;
}
function opacityKeySelector(option: OpacityOption) {
    return option.key;
}
function opacityLabelSelector(option: OpacityOption) {
    return option.label;
}
function emptyRendererParams() {
    return {};
}
function gridDatasetKeySelector(dataset: GridDataset) {
    return dataset.key;
}
function gridDatasetLabelSelector(dataset: GridDataset) {
    return dataset.title;
}
function gridKeySelector(option: GridOption) {
    return option.key;
}
function gridLabelSelector(option: GridOption) {
    return option.label;
}

interface OpacityOption {
    key: number;
    label: string;
}

// RadioInput cannot infer its renderer props from a generic component
const ColorChipRadio = ChipRadio<LayerColor>;
const OpacityChipRadio = ChipRadio<number>;
const GridChipRadio = ChipRadio<string>;

interface Props {
    sourceMetricLabel: string;
    rasters?: SourceRaster[];
}

function LayersPanel(props: Props) {
    const {
        sourceMetricLabel,
        rasters,
    } = props;

    const strings = useTranslation(i18n);
    const [panelShown, {
        toggle: togglePanel,
        setFalse: hidePanel,
    }] = useBooleanState(false);
    const {
        shadeEnabled,
        setShadeEnabled,
        shadeLayer,
        setShadeLayer,
        shadeColor,
        setShadeColor,
        bubbleEnabled,
        setBubbleEnabled,
        bubbleLayer,
        setBubbleLayer,
        bubbleColor,
        setBubbleColor,
        gridEnabled,
        setGridEnabled,
        gridDatasetKey,
        setGridDatasetKey,
        gridId,
        setGridId,
        gridColor,
        setGridColor,
        rasterEnabled,
        setRasterEnabled,
        rasterLayer,
        setRasterLayer,
        rasterColor,
        setRasterColor,
        rasterOpacity,
        setRasterOpacity,
        showLocalUnits,
        setShowLocalUnits,
    } = useContext(MalawiLayersContext);
    const {
        districtMetrics,
        gridDatasets,
    } = useMapDatasets();

    // NOTE: labels come from the backend as they are; datasets are not translated
    const options = useMemo<LayerOption[]>(
        () => [
            {
                key: FORECAST_METRIC_KEY,
                label: sourceMetricLabel,
                format: 'number',
            },
            ...districtMetrics.map((metric) => ({
                key: metric.key,
                format: metric.format,
                label: resolveToString(
                    strings.layersPanelOptionLabel,
                    {
                        dataset: metric.datasetTitle,
                        metric: metric.label,
                    },
                ),
            })),
        ],
        [districtMetrics, strings.layersPanelOptionLabel, sourceMetricLabel],
    );

    // Bubble area reads as a magnitude, so only counts get bubbles
    const bubbleOptions = useMemo(
        () => options.filter((option) => option.format === 'number'),
        [options],
    );
    const colorLabels = useMemo<Record<LayerColor, string>>(
        () => ({
            blue: strings.layersPanelColorBlue,
            red: strings.layersPanelColorRed,
            grey: strings.layersPanelColorGrey,
            purple: strings.layersPanelColorPurple,
        }),
        [strings],
    );
    const shadeColorOptions = useMemo<ColorOption[]>(
        () => (Object.keys(LAYER_COLOR_RAMPS) as LayerColor[]).map((color) => ({
            key: color,
            title: colorLabels[color],
            label: (
                <span className={styles.colorOption}>
                    {LAYER_COLOR_RAMPS[color].map((step) => (
                        <ColorPreview
                            key={step}
                            value={step}
                            shape="square"
                            size="md"
                        />
                    ))}
                </span>
            ),
        })),
        [colorLabels],
    );
    const bubbleColorOptions = useMemo<ColorOption[]>(
        () => (Object.keys(LAYER_COLOR_RAMPS) as LayerColor[]).map((color) => ({
            key: color,
            title: colorLabels[color],
            label: (
                <ColorPreview
                    value={LAYER_COLOR_RAMPS[color][3]}
                    size="md"
                />
            ),
        })),
        [colorLabels],
    );

    const toSelection = useCallback(
        (key: string | undefined): LayerSelection | undefined => {
            const option = options.find((item) => item.key === key);
            if (isNotDefined(option)) {
                return undefined;
            }
            return {
                key: option.key,
                label: option.label,
                format: option.format,
            };
        },
        [options],
    );
    const handleShadeChange = useCallback(
        (key: string | undefined) => setShadeLayer(toSelection(key)),
        [toSelection, setShadeLayer],
    );
    const handleBubbleChange = useCallback(
        (key: string | undefined) => setBubbleLayer(toSelection(key)),
        [toSelection, setBubbleLayer],
    );
    const opacityOptions = useMemo<OpacityOption[]>(
        () => RASTER_OPACITY_OPTIONS.map((opacity) => ({
            key: opacity,
            label: resolveToString(
                strings.layersPanelOpacityValue,
                { value: Math.round(opacity * 100) },
            ),
        })),
        [strings.layersPanelOpacityValue],
    );
    // Turning the section on should show something, so pick the first raster
    const handleRasterEnabledChange = useCallback(
        (value: boolean) => {
            setRasterEnabled(value);
            if (value && isNotDefined(rasterLayer)) {
                setRasterLayer(rasters?.[0]?.key);
            }
        },
        [rasters, rasterLayer, setRasterEnabled, setRasterLayer],
    );
    const selectedGridDataset = gridDatasets.find((dataset) => dataset.key === gridDatasetKey);
    const gridOptions: GridOption[] = (selectedGridDataset?.grids ?? []).map((grid) => ({
        key: grid.id,
        label: resolveToString(
            grid.shape === GRID_SHAPE_HEXAGON
                ? strings.layersPanelGridHexagons
                : strings.layersPanelGridSquares,
            { size: formatNumber(grid.sizeKm, { maximumFractionDigits: 1 }) },
        ),
    }));
    const selectGridDataset = (dataset: GridDataset | undefined) => {
        const previousGrid = selectedGridDataset?.grids.find((grid) => grid.id === gridId);
        setGridDatasetKey(dataset?.key);
        setGridId(isDefined(dataset) ? getMatchingGrid(dataset, previousGrid)?.id : undefined);
    };
    // NOTE: turning the section on should show something, so pick the first dataset
    const handleGridEnabledChange = (value: boolean) => {
        setGridEnabled(value);
        if (value && isNotDefined(selectedGridDataset)) {
            selectGridDataset(gridDatasets[0]);
        }
    };
    const handleGridDatasetChange = (key: string | undefined) => {
        selectGridDataset(gridDatasets.find((dataset) => dataset.key === key));
    };

    const handleReset = useCallback(
        () => {
            setShadeEnabled(true);
            setShadeLayer(toSelection(FORECAST_METRIC_KEY));
            setShadeColor(DEFAULT_SHADE_COLOR);
            setBubbleEnabled(false);
            setBubbleLayer(undefined);
            setBubbleColor(DEFAULT_BUBBLE_COLOR);
            setGridEnabled(false);
            setGridDatasetKey(undefined);
            setGridId(undefined);
            setGridColor(DEFAULT_GRID_COLOR);
            setRasterEnabled(false);
            setRasterLayer(undefined);
            setRasterColor(DEFAULT_RASTER_COLOR);
            setRasterOpacity(DEFAULT_RASTER_OPACITY);
            setShowLocalUnits(false);
        },
        [
            toSelection,
            setShadeEnabled,
            setShadeLayer,
            setShadeColor,
            setBubbleEnabled,
            setBubbleLayer,
            setBubbleColor,
            setGridEnabled,
            setGridDatasetKey,
            setGridId,
            setGridColor,
            setRasterEnabled,
            setRasterLayer,
            setRasterColor,
            setRasterOpacity,
            setShowLocalUnits,
        ],
    );

    return (
        <ListView
            layout="block"
            spacing="xs"
        >
            <Button
                name={undefined}
                onClick={togglePanel}
                after={panelShown
                    ? <ArrowUpSmallFillIcon />
                    : <ArrowDownSmallFillIcon />}
            >
                {strings.layersPanelLabel}
            </Button>
            {panelShown && (
                <Container
                    className={styles.layersPanel}
                    heading={strings.layersPanelHeading}
                    headingLevel={5}
                    footerActions={(
                        <>
                            <Button
                                name={undefined}
                                styleVariant="transparent"
                                onClick={handleReset}
                            >
                                {strings.layersPanelReset}
                            </Button>
                            <Button
                                name={undefined}
                                styleVariant="filled"
                                onClick={hidePanel}
                            >
                                {strings.layersPanelDone}
                            </Button>
                        </>
                    )}
                    spacing="sm"
                    withBackground
                    withPadding
                    withShadow
                    withHeaderBorder
                    withFooterBorder
                    withoutWrapInFooter
                    withContentOverflow
                >
                    <ListView
                        layout="block"
                        spacing="md"
                    >
                        <ListView
                            layout="block"
                            spacing="xs"
                        >
                            <Switch
                                name="shadeEnabled"
                                label={strings.layersPanelShadeSection}
                                value={shadeEnabled}
                                onChange={setShadeEnabled}
                            />
                            <SelectInput
                                name="shade"
                                placeholder={strings.layersPanelSelectMetric}
                                options={options}
                                keySelector={optionKeySelector}
                                labelSelector={optionLabelSelector}
                                value={shadeLayer?.key}
                                onChange={handleShadeChange}
                                disabled={!shadeEnabled}
                            />
                            <ListView spacing="sm">
                                <InputLabel disabled={!shadeEnabled}>
                                    {strings.layersPanelColorLabel}
                                </InputLabel>
                                <RadioInput
                                    name="shadeColor"
                                    options={shadeColorOptions}
                                    keySelector={colorKeySelector}
                                    labelSelector={colorLabelSelector}
                                    renderer={ColorChipRadio}
                                    rendererParams={colorRendererParams}
                                    value={shadeColor}
                                    onChange={setShadeColor}
                                    disabled={!shadeEnabled}
                                    spacing="xs"
                                />
                            </ListView>
                        </ListView>
                        <ListView
                            layout="block"
                            spacing="xs"
                        >
                            <Switch
                                name="bubbleEnabled"
                                label={strings.layersPanelBubbleSection}
                                value={bubbleEnabled}
                                onChange={setBubbleEnabled}
                            />
                            <SelectInput
                                name="bubble"
                                placeholder={strings.layersPanelSelectMetric}
                                options={bubbleOptions}
                                keySelector={optionKeySelector}
                                labelSelector={optionLabelSelector}
                                value={bubbleLayer?.key}
                                onChange={handleBubbleChange}
                                disabled={!bubbleEnabled}
                            />
                            <ListView spacing="sm">
                                <InputLabel disabled={!bubbleEnabled}>
                                    {strings.layersPanelColorLabel}
                                </InputLabel>
                                <RadioInput
                                    name="bubbleColor"
                                    options={bubbleColorOptions}
                                    keySelector={colorKeySelector}
                                    labelSelector={colorLabelSelector}
                                    renderer={ColorChipRadio}
                                    rendererParams={colorRendererParams}
                                    value={bubbleColor}
                                    onChange={setBubbleColor}
                                    disabled={!bubbleEnabled}
                                    spacing="xs"
                                />
                            </ListView>
                        </ListView>
                        {gridDatasets.length > 0 && (
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Switch
                                    name="gridEnabled"
                                    label={strings.layersPanelGridSection}
                                    description={strings.layersPanelGridDescription}
                                    value={gridEnabled}
                                    onChange={handleGridEnabledChange}
                                />
                                <SelectInput
                                    name="gridDataset"
                                    placeholder={strings.layersPanelSelectLayer}
                                    options={gridDatasets}
                                    keySelector={gridDatasetKeySelector}
                                    labelSelector={gridDatasetLabelSelector}
                                    value={gridDatasetKey}
                                    onChange={handleGridDatasetChange}
                                    disabled={!gridEnabled}
                                />
                                {gridOptions.length > 1 && (
                                    <ListView spacing="sm">
                                        <InputLabel disabled={!gridEnabled}>
                                            {strings.layersPanelCellsLabel}
                                        </InputLabel>
                                        <RadioInput
                                            name="gridId"
                                            options={gridOptions}
                                            keySelector={gridKeySelector}
                                            labelSelector={gridLabelSelector}
                                            renderer={GridChipRadio}
                                            rendererParams={emptyRendererParams}
                                            value={gridId}
                                            onChange={setGridId}
                                            disabled={!gridEnabled}
                                            spacing="xs"
                                        />
                                    </ListView>
                                )}
                                <ListView spacing="sm">
                                    <InputLabel disabled={!gridEnabled}>
                                        {strings.layersPanelColorLabel}
                                    </InputLabel>
                                    <RadioInput
                                        name="gridColor"
                                        options={shadeColorOptions}
                                        keySelector={colorKeySelector}
                                        labelSelector={colorLabelSelector}
                                        renderer={ColorChipRadio}
                                        rendererParams={colorRendererParams}
                                        value={gridColor}
                                        onChange={setGridColor}
                                        disabled={!gridEnabled}
                                        spacing="xs"
                                    />
                                </ListView>
                            </ListView>
                        )}
                        {isDefined(rasters) && rasters.length > 0 && (
                            <ListView
                                layout="block"
                                spacing="xs"
                            >
                                <Switch
                                    name="rasterEnabled"
                                    label={strings.layersPanelRasterSection}
                                    description={rasters.length === 1
                                        ? rasters[0]?.label
                                        : undefined}
                                    value={rasterEnabled}
                                    onChange={handleRasterEnabledChange}
                                />
                                {rasters.length > 1 && (
                                    <SelectInput
                                        name="raster"
                                        placeholder={strings.layersPanelSelectRaster}
                                        options={rasters}
                                        keySelector={rasterKeySelector}
                                        labelSelector={rasterLabelSelector}
                                        value={rasterLayer}
                                        onChange={setRasterLayer}
                                        disabled={!rasterEnabled}
                                    />
                                )}
                                <ListView spacing="sm">
                                    <InputLabel disabled={!rasterEnabled}>
                                        {strings.layersPanelColorLabel}
                                    </InputLabel>
                                    <RadioInput
                                        name="rasterColor"
                                        options={shadeColorOptions}
                                        keySelector={colorKeySelector}
                                        labelSelector={colorLabelSelector}
                                        renderer={ColorChipRadio}
                                        rendererParams={colorRendererParams}
                                        value={rasterColor}
                                        onChange={setRasterColor}
                                        disabled={!rasterEnabled}
                                        spacing="xs"
                                    />
                                </ListView>
                                <ListView spacing="sm">
                                    <InputLabel disabled={!rasterEnabled}>
                                        {strings.layersPanelOpacityLabel}
                                    </InputLabel>
                                    <RadioInput
                                        name="rasterOpacity"
                                        options={opacityOptions}
                                        keySelector={opacityKeySelector}
                                        labelSelector={opacityLabelSelector}
                                        renderer={OpacityChipRadio}
                                        rendererParams={emptyRendererParams}
                                        value={rasterOpacity}
                                        onChange={setRasterOpacity}
                                        disabled={!rasterEnabled}
                                        spacing="xs"
                                    />
                                </ListView>
                            </ListView>
                        )}
                        <Switch
                            name="localUnits"
                            label={strings.layersPanelLocalUnits}
                            description={strings.layersPanelLocalUnitsDescription}
                            value={showLocalUnits}
                            onChange={setShowLocalUnits}
                        />
                    </ListView>
                </Container>
            )}
        </ListView>
    );
}

export default LayersPanel;
