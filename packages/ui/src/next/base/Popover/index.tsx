import {
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import {
    _cs,
    bound,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import DataDisplayListContext from '#contexts/data-display-list';
import placeBesideTrigger from '#next/utils/placement';

import Portal from '../Portal';

import styles from './styles.module.css';

// NOTE: without the Popover API, the surface is rendered in a Portal instead
const SUPPORTS_POPOVER = typeof HTMLElement !== 'undefined'
    && typeof HTMLElement.prototype.showPopover === 'function';

// NOTE: CSS anchor positioning came to browsers after the Popover API;
// without it the surface is placed from the trigger's box, with no pointer
const SUPPORTS_ANCHOR_POSITIONING = typeof CSS !== 'undefined'
    && CSS.supports('position-area', 'bottom');

export interface Props {
    /**
     * Id for the floating surface. Used by disclosure components
     * (e.g. Dropdown) to wire `aria-controls` from their trigger.
     */
    id?: string;
    className?: string;
    pointerClassName?: string;
    elementRef?: React.RefObject<HTMLDivElement | null>;
    parentRef: React.RefObject<HTMLElement | null>;
    children?: React.ReactNode;
    preferredWidth?: number;
}

function showPopoverSafely(element: HTMLElement | null) {
    // NOTE: the guards also cover StrictMode's double-invoked effects
    if (!SUPPORTS_POPOVER || !element || !element.isConnected) {
        return;
    }
    if (!element.matches(':popover-open')) {
        element.showPopover();
    }
}

function placeWithoutAnchor(
    trigger: HTMLElement,
    surface: HTMLElement,
    preferredWidth: number | undefined,
) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    // NOTE: the widths of the CSS, which reads the trigger's width through the anchor
    const width = bound(
        isDefined(preferredWidth) ? preferredWidth * rem : trigger.offsetWidth,
        16 * rem,
        window.innerWidth - 2 * rem,
    );
    // eslint-disable-next-line no-param-reassign
    surface.style.margin = '0';
    // eslint-disable-next-line no-param-reassign
    surface.style.width = `${width}px`;
    placeBesideTrigger(trigger, surface, 0.25 * rem, rem);
}

/**
 * A floating surface in the top layer, anchored to `parentRef` (building
 * block). It is for HTML triggers; overlays inside an SVG, such as chart
 * tooltips, use `Tooltip`. It is open while mounted, and has no ARIA role.
 */
function Popover(props: Props) {
    const {
        id,
        parentRef,
        elementRef,
        children,
        className,
        pointerClassName,
        preferredWidth,
    } = props;

    const generatedId = useId();
    // A valid CSS dashed-ident anchor name (useId may contain ':').
    const anchorName = `--popover-${generatedId.replace(/[^\w-]/g, '')}`;

    const internalContentRef = useRef<HTMLDivElement>(null);
    const contentRef = elementRef ?? internalContentRef;
    const pointerRef = useRef<HTMLDivElement>(null);

    // CSS anchor positioning flips the content box above the trigger when there
    // is no room below; we read that resolved orientation back so the (separate)
    // pointer can sit on the matching side instead of flipping on its own.
    const [isFlipped, setIsFlipped] = useState(false);

    useLayoutEffect(
        () => {
            const parentElement = parentRef.current;
            const contentElement = contentRef.current;
            // Establish the anchor on the trigger so the popover (which lives in
            // the top layer) can position against it via CSS anchor positioning.
            parentElement?.style.setProperty('anchor-name', anchorName);

            // Reveal once on mount; the composing component unmounts to close.
            showPopoverSafely(contentElement);
            showPopoverSafely(pointerRef.current);

            const updateOrientation = () => {
                if (isNotDefined(parentElement) || isNotDefined(contentElement)) {
                    return;
                }
                if (!SUPPORTS_ANCHOR_POSITIONING) {
                    placeWithoutAnchor(parentElement, contentElement, preferredWidth);
                }
                const parentRect = parentElement.getBoundingClientRect();
                const contentRect = contentElement.getBoundingClientRect();
                // content sits entirely above the trigger => flipped
                setIsFlipped(contentRect.bottom <= parentRect.top + 1);
            };

            updateOrientation();
            window.addEventListener('scroll', updateOrientation, true);
            window.addEventListener('resize', updateOrientation);

            return () => {
                parentElement?.style.removeProperty('anchor-name');
                window.removeEventListener('scroll', updateOrientation, true);
                window.removeEventListener('resize', updateOrientation);
            };
        },
        [parentRef, anchorName, contentRef, preferredWidth],
    );

    // CSS custom properties aren't part of the CSSProperties type
    const anchorStyle = {
        '--popover-anchor-name': anchorName,
        '--popover-preferred-width': isDefined(preferredWidth) ? `${preferredWidth}rem` : undefined,
    } as unknown as React.CSSProperties;

    // native top layer when supported; otherwise no popover attribute (so the
    // element is visible) and a Portal is used to escape ancestor overflow.
    const popoverValue = SUPPORTS_POPOVER ? 'manual' : undefined;

    const content = (
        <>
            <div
                popover={popoverValue}
                id={id}
                ref={contentRef}
                style={anchorStyle}
                className={_cs(styles.popup, className)}
            >
                {/* NOTE: a popup is its own region, so the facts in it do not
                join or take the emphasis of a list around the trigger */}
                <DataDisplayListContext.Provider value={undefined}>
                    {children}
                </DataDisplayListContext.Provider>
            </div>
            {SUPPORTS_ANCHOR_POSITIONING && (
                <div
                    popover={popoverValue}
                    ref={pointerRef}
                    style={anchorStyle}
                    className={_cs(styles.pointer, isFlipped && styles.flipped, pointerClassName)}
                >
                    <svg
                        className={styles.icon}
                        viewBox="0 0 200 100"
                    >
                        <path
                            d="M0 100 L100 0 L200 100Z"
                        />
                    </svg>
                </div>
            )}
        </>
    );

    if (SUPPORTS_POPOVER) {
        return content;
    }

    return (
        <Portal>
            {content}
        </Portal>
    );
}

export default Popover;
