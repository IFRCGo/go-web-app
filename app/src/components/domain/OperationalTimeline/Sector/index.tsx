import {
    type CSSProperties,
    useId,
} from 'react';
import { ArrowDownSmallFillIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Description,
    Heading,
} from '@ifrc-go/ui/next';
import {
    ContainerLayout,
    RawButton,
    TextLayout,
} from '@ifrc-go/ui/next/base';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';

import Bar from '../Bar';
import {
    PHASES,
    type TimelineSector,
} from '../types';
import {
    getConnectors,
    isEdgePhase,
    packLanes,
} from '../utils';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    sector: TimelineSector;
    initiallyExpanded?: boolean;
}

// FIXME: ExpandableSection cannot line its content up with the columns around it
// or keep its header in view in a scrolling parent, so this is built from RawButton
function Sector(props: Props) {
    const {
        sector,
        initiallyExpanded,
    } = props;

    const strings = useTranslation(i18n);
    const contentId = useId();
    const [expanded, { toggle: toggleExpanded }] = useBooleanState(initiallyExpanded);

    const { positionedBars, numLanes } = packLanes(sector.bars);
    const connectors = getConnectors(positionedBars, numLanes);
    const lastConnector = connectors[connectors.length - 1];

    return (
        <ContainerLayout
            className={styles.sector}
            backgroundColor="foreground"
            boxShadow="md"
            spacing="none"
        >
            <div className={styles.header}>
                <Heading variant="card">
                    <TextLayout textSize="lg">
                        {isDefined(sector.url) ? (
                            <Link href={sector.url}>
                                <TextLayout fontWeight="semibold">
                                    {sector.label}
                                </TextLayout>
                            </Link>
                        ) : sector.label}
                    </TextLayout>
                </Heading>
                <RawButton
                    className={styles.toggleButton}
                    name={undefined}
                    onClick={toggleExpanded}
                    aria-label={resolveToString(
                        strings.sectorToggleLabel,
                        { sector: sector.label },
                    )}
                    aria-expanded={expanded}
                    aria-controls={contentId}
                >
                    <ArrowDownSmallFillIcon
                        className={_cs(styles.indicator, expanded && styles.expanded)}
                    />
                </RawButton>
            </div>
            {expanded && (
                <div
                    id={contentId}
                    className={styles.content}
                >
                    <Description
                        className={styles.description}
                        variant="light"
                        textSize="sm"
                    >
                        {sector.description}
                    </Description>
                    <div className={styles.lanes}>
                        {PHASES.map((phase, index) => (
                            <div
                                key={phase}
                                className={_cs(
                                    styles.phase,
                                    isEdgePhase(phase) && styles.edgePhase,
                                )}
                                // NOTE: without an end line, it would stretch up to the last column
                                style={{ gridColumn: `${index + 1} / ${index + 2}` }}
                            />
                        ))}
                        {positionedBars.length === 0 && (
                            <Description
                                className={styles.message}
                                variant="light"
                                textSize="sm"
                            >
                                {strings.sectorWithoutTimelineMessage}
                            </Description>
                        )}
                        {isDefined(lastConnector) && (
                            <div
                                className={styles.connectorSpine}
                                style={{
                                    gridRowEnd: lastConnector.lane + 2,
                                    '--num-lanes': lastConnector.lane + 1,
                                } as CSSProperties}
                            />
                        )}
                        {connectors.map((connector) => (
                            <div
                                key={connector.lane}
                                className={styles.connectorBranch}
                                style={{
                                    gridRow: connector.lane + 1,
                                    gridColumnEnd: connector.endIndex + 1,
                                }}
                            />
                        ))}
                        {positionedBars.map((bar) => (
                            <Bar
                                key={bar.id}
                                bar={bar}
                            />
                        ))}
                    </div>
                </div>
            )}
        </ContainerLayout>
    );
}

export default Sector;
