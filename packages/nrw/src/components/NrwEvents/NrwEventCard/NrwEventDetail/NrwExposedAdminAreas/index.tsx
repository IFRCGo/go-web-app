import {
    useContext,
    useMemo,
} from 'react';
import { faLocationDot } from '@fortawesome/pro-regular-svg-icons';
import {
    faLocationCrosshairs,
    faPersonRays,
} from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { NumberOutput } from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    _cs,
    isDefined,
    isNotDefined,
    sum,
} from '@togglecorp/fujs';

import NrwAdminAreasContext from '../../../../../contexts/NrwAdminAreasContext';
import { type NrwAdminAreaFeatureCollection } from '../../../../../types';
import { type NrwExposedPopulationScale } from '../../../../../utils/colors';
import { parseAdminAreaProperties } from '../../../../../utils/common';
import NrwExposedAdminAreaRow from './NrwExposedAdminAreaRow';

import i18n from './i18n.json';
import styles from './styles.module.css';

// The rows of the table, most exposed first, coloured as their map polygons.
function getExposedAdminAreaRows(
    adminAreas: NrwAdminAreaFeatureCollection,
    scale: NrwExposedPopulationScale,
) {
    const { getRampStep, exposedPopulationByPlaceCode } = scale;

    return adminAreas.features
        .map((feature) => parseAdminAreaProperties(feature.properties))
        .filter(isDefined)
        .map((adminArea) => {
            const exposedPopulation = exposedPopulationByPlaceCode.get(adminArea.placeCode);
            return {
                adminArea,
                exposedPopulation,
                rampStep: getRampStep(exposedPopulation),
            };
        })
        .sort((a, b) => (b.exposedPopulation ?? 0) - (a.exposedPopulation ?? 0));
}

interface Props {
    className?: string;
}

function NrwExposedAdminAreas(props: Props) {
    const { className } = props;

    const strings = useTranslation(i18n);
    const {
        adminLevel,
        adminLevelLabels,
        adminAreas,
        exposedPopulationScale,
        pending,
        parentAdminArea,
        selectedAdminArea,
        hoveredPlaceCode,
        onAdminAreaHoverChange,
        drillDown,
    } = useContext(NrwAdminAreasContext);

    const adminAreaLabel = adminLevelLabels?.[adminLevel]?.plural
        ?? strings.nrwExposedAdminAreasFallbackLabel;

    const rows = useMemo(
        () => (isDefined(adminAreas) && isDefined(exposedPopulationScale)
            ? getExposedAdminAreaRows(adminAreas, exposedPopulationScale)
            : []),
        [adminAreas, exposedPopulationScale],
    );
    const totalExposedPopulation = sum(rows.map((row) => row.exposedPopulation ?? 0));

    if (isNotDefined(adminAreas) && pending) {
        return (
            <div className={_cs(styles.nrwExposedAdminAreas, styles.message, className)}>
                {resolveToString(strings.nrwExposedAdminAreasPendingMessage, { adminAreaLabel })}
            </div>
        );
    }

    if (rows.length === 0) {
        return (
            <div className={_cs(styles.nrwExposedAdminAreas, styles.message, className)}>
                {resolveToString(strings.nrwExposedAdminAreasEmptyMessage, { adminAreaLabel })}
            </div>
        );
    }

    const parentAdminAreaLabel = isDefined(parentAdminArea)
        ? adminLevelLabels?.[parentAdminArea.adminLevel]?.singular
        : undefined;

    return (
        <div className={_cs(styles.nrwExposedAdminAreas, className)}>
            {isDefined(parentAdminArea) && (
                <div className={styles.selectedAdminArea}>
                    <FontAwesomeIcon
                        className={styles.selectedAdminAreaIcon}
                        icon={faLocationCrosshairs}
                    />
                    {strings.nrwExposedAdminAreasSelectedAreaLabel}
                    <span className={styles.selectedAdminAreaValue}>
                        {isDefined(parentAdminAreaLabel)
                            ? resolveToString(
                                strings.nrwExposedAdminAreasSelectedAreaValue,
                                {
                                    name: parentAdminArea.name,
                                    adminAreaLabel: parentAdminAreaLabel,
                                },
                            )
                            : parentAdminArea.name}
                    </span>
                </div>
            )}
            <div className={styles.exposedAdminAreaTotals}>
                <div>
                    {resolveToString(
                        strings.nrwExposedAdminAreasTotalAreas,
                        { adminAreaLabel: adminAreaLabel.toLowerCase() },
                    )}
                    <NumberOutput
                        className={styles.exposedAdminAreaTotalValue}
                        value={rows.length}
                    />
                </div>
                <div>
                    {strings.nrwExposedAdminAreasTotalPopulation}
                    <NumberOutput
                        className={styles.exposedAdminAreaTotalValue}
                        value={totalExposedPopulation}
                        invalidText="--"
                    />
                </div>
            </div>
            <table className={styles.exposedAdminAreasTable}>
                <thead>
                    <tr>
                        <th>
                            <span className={styles.columnHeading}>
                                <FontAwesomeIcon icon={faLocationDot} />
                                {resolveToString(
                                    strings.nrwExposedAdminAreasAreaColumn,
                                    { adminAreaLabel: adminAreaLabel.toLowerCase() },
                                )}
                            </span>
                        </th>
                        <th>
                            <span className={styles.columnHeading}>
                                <FontAwesomeIcon icon={faPersonRays} />
                                {strings.nrwExposedAdminAreasPopulationColumn}
                            </span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({ adminArea, exposedPopulation, rampStep }) => (
                        <NrwExposedAdminAreaRow
                            key={adminArea.placeCode}
                            adminArea={adminArea}
                            exposedPopulation={exposedPopulation}
                            rampStep={rampStep}
                            hovered={hoveredPlaceCode === adminArea.placeCode}
                            selected={selectedAdminArea?.placeCode === adminArea.placeCode}
                            disabled={pending}
                            onHoverChange={onAdminAreaHoverChange}
                            onDrillDown={drillDown}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default NrwExposedAdminAreas;
