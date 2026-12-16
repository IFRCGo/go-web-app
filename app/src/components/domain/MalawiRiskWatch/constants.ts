export const MALAWI_ISO3 = 'MWI';

export const JBA_RUNS_LIMIT = 60;
export const JBA_DEFAULT_LEAD_TIME_DAYS = 3;
// Pending confirmation with MRCS; any forecasted impact counts for now
export const JBA_IMPACT_THRESHOLD = 1;

// NOTE: `index` is a unitless score around zero, so it keeps decimals where `number` rounds
export type MetricFormat = 'number' | 'percent' | 'index';

export type LayerColor = 'blue' | 'red' | 'grey' | 'purple';
// Light to dark, one colour per class; bubbles use the darkest
export const LAYER_COLOR_RAMPS: Record<LayerColor, [string, string, string, string]> = {
    blue: ['#c7d3e0', '#7d8b9d', '#4c5d9b', '#011e41'],
    red: ['#fdccd0', '#fa999f', '#f8666f', '#f5333f'],
    grey: ['#e0e0e0', '#bdbdbd', '#8f8f8f', '#616161'],
    // NOTE: ends on GO's PER purple
    purple: ['#e1d1ec', '#c3a3d9', '#a476c6', '#8648b3'],
};
export const DEFAULT_SHADE_COLOR: LayerColor = 'blue';
export const DEFAULT_BUBBLE_COLOR: LayerColor = 'grey';
// NOTE: gridded cells sit on top of the district shading, so they need a ramp of their own
export const DEFAULT_GRID_COLOR: LayerColor = 'purple';
// Contrasts with the default shade so the raster reads on top of it
export const DEFAULT_RASTER_COLOR: LayerColor = 'red';
export const RASTER_OPACITY_OPTIONS = [0.25, 0.5, 0.75, 1];
export const DEFAULT_RASTER_OPACITY = 0.75;
// Upper bound on pixels read per viewport; a coarser overview is used beyond it
export const RASTER_MAX_WINDOW_PIXELS = 1536 * 1536;

// The active source's own metric, selectable next to the district table metrics
export const FORECAST_METRIC_KEY = 'forecast';
export const BUBBLE_MAX_RADIUS = 20;
// Keeps thematic layers under the basemap labels and the hazard markers
export const BASEMAP_ADMIN_1_BOUNDARY_LAYER = 'admin-1-boundary';

// National trigger: exceeded when the return period is at or above this many years
export const ARC_TRIGGER_RP_THRESHOLD = 5;
// MRCS has confirmed the trigger; the notification states come after confirmation
export const ARC_CONFIRMED_STATUSES = ['confirmed', 'sent', 'send_failed'];
