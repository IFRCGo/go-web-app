import {
    type UIEvent,
    useRef,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { ListView } from '@ifrc-go/ui/next';
import { TextLayout } from '@ifrc-go/ui/next/base';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import Sector from './Sector';
import {
    type PhaseKey,
    PHASES,
} from './types';
import useTimelineSectors from './useTimelineSectors';
import { isEdgePhase } from './utils';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    className?: string;
}

function OperationalTimeline(props: Props) {
    const { className } = props;

    const strings = useTranslation(i18n);
    const sectors = useTimelineSectors();
    const headerRef = useRef<HTMLDivElement>(null);

    // NOTE: the header sits outside the scrolling content, as it could not
    // stick to the page from inside it
    const handleContentScroll = (event: UIEvent<HTMLDivElement>) => {
        if (isDefined(headerRef.current)) {
            headerRef.current.scrollLeft = event.currentTarget.scrollLeft;
        }
    };

    const phaseLabels: Record<PhaseKey, string> = {
        pre_disaster: strings.phasePreDisaster,
        w1: strings.phaseW1,
        w2: strings.phaseW2,
        w3: strings.phaseW3,
        w4: strings.phaseW4,
        month_2: strings.phaseMonth2,
        month_3: strings.phaseMonth3,
        month_4: strings.phaseMonth4,
        month_5_12: strings.phaseMonth5To12,
        closure: strings.phaseClosure,
    };

    return (
        <div className={_cs(styles.operationalTimeline, className)}>
            <div
                ref={headerRef}
                className={styles.header}
            >
                <div className={styles.phaseHeader}>
                    {PHASES.map((phase) => (
                        <TextLayout
                            key={phase}
                            className={_cs(
                                styles.phase,
                                isEdgePhase(phase) && styles.edgePhase,
                            )}
                            textColor="strong"
                            fontWeight="semibold"
                            textWrap="balance"
                        >
                            {phaseLabels[phase]}
                        </TextLayout>
                    ))}
                </div>
            </div>
            <div
                className={styles.content}
                onScroll={handleContentScroll}
            >
                <ListView
                    className={styles.sectors}
                    layout="block"
                    spacing="2xs"
                    layoutOptions={{ withoutSpacingOpticalCorrection: true }}
                >
                    {sectors.map((sector, index) => (
                        <Sector
                            key={sector.id}
                            sector={sector}
                            initiallyExpanded={index === 0}
                        />
                    ))}
                </ListView>
            </div>
        </div>
    );
}

export default OperationalTimeline;
