import { useCallback } from 'react';
import {
    ChevronDownLineIcon,
    ChevronUpLineIcon,
} from '@ifrc-go/icons';

import useTranslation from '#hooks/useTranslation';
import ButtonLayout from '#next/base/ButtonLayout';
import RawButton from '#next/base/RawButton';

import i18n from './i18n.json';

export interface Props {
    className?: string;
    expanded: boolean;
    onExpandedChange: (expanded: boolean) => void;
    /** The id of the content it shows and hides */
    controls?: string;
}

/** A small "More" / "Less" toggle for content shown on demand */
function MoreToggle(props: Props) {
    const {
        className,
        expanded,
        onExpandedChange,
        controls,
    } = props;

    const strings = useTranslation(i18n);

    const handleToggleClick = useCallback(
        () => onExpandedChange(!expanded),
        [onExpandedChange, expanded],
    );

    return (
        <RawButton
            className={className}
            name={undefined}
            onClick={handleToggleClick}
            aria-expanded={expanded}
            aria-controls={controls}
        >
            <ButtonLayout
                tone="primary"
                fill="none"
                shape="inline"
                textSize="sm"
                after={expanded ? <ChevronUpLineIcon /> : <ChevronDownLineIcon />}
            >
                {expanded ? strings.moreToggleLessLabel : strings.moreToggleMoreLabel}
            </ButtonLayout>
        </RawButton>
    );
}

export default MoreToggle;
