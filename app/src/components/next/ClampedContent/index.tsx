import {
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import { useBooleanState } from '@ifrc-go/ui/hooks';
import {
    ListView,
    MoreToggle,
} from '@ifrc-go/ui/next';
import {
    _cs,
    isNotDefined,
} from '@togglecorp/fujs';

import styles from './styles.module.css';

type Size = 'sm' | 'md' | 'lg';

const sizeToClassName: Record<Size, string | undefined> = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
};

interface Props {
    children?: React.ReactNode;
    /** The height the content is cut to; defaults to md */
    size?: Size;
    // NOTE: the expanded state resets when this changes, so an instance that
    // gets re-used for different content does not stay expanded
    resetKey?: string | number | null;
}

/**
 * Content cut to a height, with a "More" toggle when it overflows by more
 * than a couple of lines; content that only just overflows shows in full
 */
function ClampedContent(props: Props) {
    const {
        children,
        size = 'md',
        resetKey,
    } = props;

    const contentId = useId();
    const [
        expanded,
        {
            setFalse: collapse,
            setValue: setExpanded,
        },
    ] = useBooleanState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    // NOTE: undefined until measured, and kept cut meanwhile so long content does not flash in full
    const [overflows, setOverflows] = useState<boolean>();

    useEffect(() => {
        collapse();

        const element = contentRef.current;
        if (isNotDefined(element)) {
            return undefined;
        }

        // NOTE: the content height changes after the initial render (images and
        // embeds load lazily, viewport resizes reflow the text), so we
        // re-measure whenever the element's box changes instead of once
        const resizeObserver = new ResizeObserver(() => {
            // NOTE: content that only just overflows is shown in full, as the
            // toggle would take about as much room as what it hides
            const style = getComputedStyle(element);
            const clampHeight = parseFloat(style.getPropertyValue('--clamp-height'));
            const tolerance = parseFloat(style.getPropertyValue('--clamp-tolerance'));
            setOverflows(element.scrollHeight > clampHeight + tolerance);
        });
        resizeObserver.observe(element);

        return () => {
            resizeObserver.disconnect();
        };
    }, [resetKey, collapse]);

    return (
        <ListView layout="block">
            <div
                id={contentId}
                ref={contentRef}
                className={_cs(
                    styles.content,
                    sizeToClassName[size],
                    !expanded && overflows !== false && styles.collapsed,
                )}
            >
                {children}
            </div>
            {overflows && (
                <ListView layoutOptions={{ align: 'end' }}>
                    <MoreToggle
                        expanded={expanded}
                        onExpandedChange={setExpanded}
                        controls={contentId}
                    />
                </ListView>
            )}
        </ListView>
    );
}

export default ClampedContent;
