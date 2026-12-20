import { _cs } from '@togglecorp/fujs';

import RawDisplay from '#next/base/RawDisplay';
import SpinnerLayout from '#next/base/Spinner';
import TextLayout from '#next/base/TextLayout';
import type {
    NumberFormatOptions,
    NumberFormatPreset,
} from '#utils/format';
import {
    getTextSizeClassName,
    type TextSizeType,
} from '#utils/style';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    value: number | null | undefined;
    /** number (default): grouped digits; percent: 0 to 100 as 64%; compact: 1.2M */
    format?: NumberFormatPreset;
    formatOptions?: NumberFormatOptions;
    /** Under the value; left out when the label is shown elsewhere, such as a card heading */
    label?: React.ReactNode;
    /** Muted text after the value, such as "/ 4" */
    supplement?: React.ReactNode;
    /** An info icon right after the value, such as a MoreInfo */
    info?: React.ReactNode;
    /** Size of the value; defaults to 3xl */
    textSize?: TextSizeType;
    /** Shown when the value is missing; defaults to "--" from the defaults context */
    invalidText?: React.ReactNode;
    /** Loading: a spinner holds the value's place, so the figure keeps its size */
    pending?: boolean;
}

/**
 * A prominent number over a smaller label. For a key figure on its own
 * surface, with an icon or progress, use KeyFigureCard.
 */
function KeyFigure(props: Props) {
    const {
        className,
        value,
        format,
        formatOptions,
        label,
        supplement,
        info,
        textSize = '3xl',
        invalidText,
        pending,
    } = props;

    const valueClassName = _cs(styles.value, getTextSizeClassName(textSize));

    return (
        <div
            className={_cs(styles.keyFigure, className)}
            aria-busy={pending || undefined}
        >
            <div className={styles.valueRow}>
                {pending ? (
                    <span className={valueClassName}>
                        <SpinnerLayout
                            className={styles.spinner}
                            decorative
                        />
                    </span>
                ) : (
                    <RawDisplay
                        className={valueClassName}
                        valueType="number"
                        value={value}
                        format={format}
                        formatOptions={formatOptions}
                        invalidText={invalidText}
                    />
                )}
                {!pending && supplement && (
                    <TextLayout
                        as="span"
                        className={styles.supplement}
                        textColor="light"
                    >
                        {supplement}
                    </TextLayout>
                )}
                {info}
            </div>
            {label && (
                <div className={styles.label}>
                    {label}
                </div>
            )}
        </div>
    );
}

export default KeyFigure;
