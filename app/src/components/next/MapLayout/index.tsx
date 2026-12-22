import { ListView } from '@ifrc-go/ui/next';

interface Props {
    /** The map (a BaseMap with its GoMapContainer) */
    children: React.ReactNode;
    /** A panel beside the map, as tall as the map, such as a list of what it shows */
    sidebar?: React.ReactNode;
    /** Under the map and its panel, such as the legend */
    footer?: React.ReactNode;
}

// NOTE: the map, its panel and its footer all have visible edges, so they
// share one gap with no text correction
const MAP_SPACING = 'xs';

/** A map with an optional panel beside it and a footer under both, at one gap */
function MapLayout(props: Props) {
    const {
        children,
        sidebar,
        footer,
    } = props;

    const mapRow = sidebar ? (
        <ListView
            layout="grid"
            spacing={MAP_SPACING}
            layoutOptions={{ sidebar: { position: 'end', withMatchedHeight: true } }}
        >
            {children}
            {sidebar}
        </ListView>
    ) : children;

    if (!footer) {
        return mapRow;
    }

    return (
        <ListView
            layout="block"
            spacing={MAP_SPACING}
            layoutOptions={{ withoutSpacingOpticalCorrection: true }}
        >
            {mapRow}
            {footer}
        </ListView>
    );
}

export default MapLayout;
