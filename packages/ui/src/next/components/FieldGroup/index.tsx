import {
    useContext,
    useId,
    useMemo,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import SurfaceContext, {
    getContrastBackground,
    type SurfaceContextProps,
} from '#contexts/surface';
import InputError from '#next/base/InputError';
import ListLayout, { type NumColumns } from '#next/base/ListLayout';
import { useNestedHeadingLevel } from '#next/utils/heading';

import Description from '../Description';
import FlavourHeading from '../FlavourHeading';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    heading?: React.ReactNode;
    description?: React.ReactNode;
    info?: React.ReactNode;
    actions?: React.ReactNode;
    /** Shows an asterisk after the heading */
    required?: boolean;
    /** The inputs span the whole width, under the heading instead of beside it */
    withFullWidth?: boolean;
    /**
     * contrast: the neutral opposite of the surrounding surface, which sets
     * a group apart inside a white card
     */
    surface?: 'contrast';
    /** An error for the group as a whole (an array field), shown under the inputs */
    error?: React.ReactNode;
    /** The inputs */
    children?: React.ReactNode;
    /** The inputs are laid out in a grid; defaults to one column */
    layoutOptions?: { numPreferredColumns?: NumColumns };
}

/**
 * Related inputs with their heading and description beside them (above
 * them on narrow screens), as a group named by its heading. It is the
 * building unit of a FormSection. Without a heading the column stays
 * empty, so the inputs line up with those of the other groups;
 * `withFullWidth` gives them the whole width instead, under the heading.
 */
function FieldGroup(props: Props) {
    const {
        className,
        heading,
        description,
        info,
        actions,
        required,
        withFullWidth,
        surface,
        error,
        children,
        layoutOptions,
    } = props;

    const headingId = useId();
    const { level, contextValue } = useNestedHeadingLevel('group');
    const parentHeadingLevel = useContext(HeadingLevelContext);

    const parentSurface = useContext(SurfaceContext);
    const background = surface === 'contrast'
        ? getContrastBackground(parentSurface.background)
        : 'foreground';
    const surfaceValue = useMemo<SurfaceContextProps>(
        () => ({
            background,
            dark: false,
        }),
        [background],
    );

    const inputs = (
        <ListLayout
            layout="block"
            spacing="sm"
        >
            <ListLayout
                layout="grid"
                numPreferredColumns={layoutOptions?.numPreferredColumns ?? 1}
            >
                <HeadingLevelContext.Provider value={heading ? contextValue : parentHeadingLevel}>
                    {children}
                </HeadingLevelContext.Provider>
            </ListLayout>
            {error && <InputError>{error}</InputError>}
        </ListLayout>
    );

    const headingColumnEmpty = !heading && !description && !actions;

    const header = (
        <div
            className={_cs(
                styles.header,
                headingColumnEmpty && styles.emptyHeader,
                withFullWidth && styles.headerAboveInputs,
            )}
        >
            {(heading || actions) && (
                <div className={styles.headingRow}>
                    {heading && (
                        <FlavourHeading
                            id={headingId}
                            level={level}
                            variant="group"
                            info={info}
                            required={required}
                        >
                            {heading}
                        </FlavourHeading>
                    )}
                    {actions}
                </div>
            )}
            <Description
                variant="light"
                textSize="sm"
            >
                {description}
            </Description>
        </div>
    );

    let content: React.ReactNode;
    if (!withFullWidth) {
        content = (
            <ListLayout
                layout="grid"
                sidebar={{ position: 'start' }}
                spacing="lg"
            >
                {header}
                {inputs}
            </ListLayout>
        );
    } else if (headingColumnEmpty) {
        content = inputs;
    } else {
        content = (
            <ListLayout layout="block">
                {header}
                {inputs}
            </ListLayout>
        );
    }

    return (
        <div
            role={heading ? 'group' : undefined}
            aria-labelledby={heading ? headingId : undefined}
            className={_cs(
                styles.fieldGroup,
                background === 'background' && styles.onBackground,
                className,
            )}
        >
            <SurfaceContext.Provider value={surfaceValue}>
                {content}
            </SurfaceContext.Provider>
        </div>
    );
}

export default FieldGroup;
