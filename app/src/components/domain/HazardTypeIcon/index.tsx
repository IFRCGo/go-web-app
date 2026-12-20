import {
    CycloneIcon,
    DroughtIcon,
    EarthquakeIcon,
    FloodIcon,
    ForestFireIcon,
    StormIcon,
} from '@ifrc-go/icons';
import { LegendItem } from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import {
    type HazardType,
    hazardTypeToColorMap,
} from '#utils/domain/risk';

const hazardTypeToIcon: Partial<Record<HazardType, React.ReactNode>> = {
    FL: <FloodIcon />,
    TC: <CycloneIcon />,
    TS: <CycloneIcon />,
    SS: <StormIcon />,
    EQ: <EarthquakeIcon />,
    DR: <DroughtIcon />,
    WF: <ForestFireIcon />,
};

interface Props {
    hazardType: HazardType | '' | null | undefined;
}

/** A hazard's icon on its colour, as its marker shows on the risk maps */
function HazardTypeIcon(props: Props) {
    const { hazardType } = props;

    if (isNotDefined(hazardType) || hazardType === '') {
        return null;
    }

    const icon = hazardTypeToIcon[hazardType];
    if (isNotDefined(icon)) {
        return null;
    }

    return (
        <LegendItem
            color={hazardTypeToColorMap[hazardType]}
            icon={icon}
        />
    );
}

export default HazardTypeIcon;
