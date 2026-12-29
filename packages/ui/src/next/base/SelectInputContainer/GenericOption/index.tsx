import React, {
    useCallback,
    useEffect,
    useRef,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import scrollToCenterInParent from '#utils/scroll';

import RawButton from '../../RawButton';

import styles from './styles.module.css';

export interface ContentBaseProps {
    containerClassName?: string;
    title?: string;
}
export type OptionKey = string | number;

export interface Props<
    RENDER_PROPS extends ContentBaseProps,
    OPTION_KEY extends OptionKey,
    OPTION,
> {
    optionContainerClassName?: string;
    contentRenderer: (props: Pick<RENDER_PROPS, Exclude<keyof RENDER_PROPS, 'containerClassName' | 'title'>>) => React.ReactNode;
    contentRendererParam: (key: OPTION_KEY, opt: OPTION) => RENDER_PROPS;
    option: OPTION;
    optionKey: OPTION_KEY;
    onClick: (optionKey: OPTION_KEY, option: OPTION) => void;
    focusedKey?: { key: OPTION_KEY, mouse?: boolean } | undefined;
    /** DOM id so the combobox input can point aria-activedescendant at it. */
    optionNodeId?: string;
    /** Whether this option is currently chosen (drives aria-selected). */
    isSelected?: boolean;
}
function GenericOption<
    RENDER_PROPS extends ContentBaseProps,
    OPTION_KEY extends OptionKey,
    OPTION,
>(props: Props<RENDER_PROPS, OPTION_KEY, OPTION>) {
    const {
        optionContainerClassName,
        contentRenderer,
        contentRendererParam,
        option,
        onClick,
        optionKey,
        focusedKey,
        optionNodeId,
        isSelected = false,
    } = props;

    const params = contentRendererParam(optionKey, option);
    const {
        containerClassName,
        title,
        ...contentRendererProps
    } = params;

    const isFocused = focusedKey?.key === optionKey;

    const divRef = useRef<HTMLButtonElement>(null);

    useEffect(
        () => {
            if (focusedKey && focusedKey.key === optionKey && !focusedKey.mouse && divRef.current) {
                // NOTE: scrollIntoView would also scroll the page behind the popup
                scrollToCenterInParent(divRef.current);
            }
        },
        [optionKey, focusedKey],
    );

    const handleClick = useCallback(
        () => {
            onClick(optionKey, option);
        },
        [optionKey, option, onClick],
    );

    // FIXME: use button layout
    return (
        <RawButton
            elementRef={divRef}
            id={optionNodeId}
            role="option"
            aria-selected={isSelected}
            tabIndex={-1}
            className={_cs(
                styles.genericOption,
                optionContainerClassName,
                containerClassName,
            )}
            onClick={handleClick}
            title={title}
            name={optionKey}
            focused={isFocused}
        >
            {contentRenderer(contentRendererProps)}
        </RawButton>
    );
}
export default GenericOption;
