import {
    useContext,
    useId,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import InputError from '#next/base/InputError';
import ListLayout, { type NumColumns } from '#next/base/ListLayout';
import { useNestedHeadingLevel } from '#next/utils/heading';

import Description from '../Description';
import FlavourHeading from '../FlavourHeading';

import styles from './styles.module.css';

interface BaseProps {
    className?: string;
    /** An error for the group as a whole (an array field), shown under the inputs */
    error?: React.ReactNode;
    /** The inputs */
    children?: React.ReactNode;
    /** The inputs are laid out in a grid; defaults to one column */
    layoutOptions?: { numPreferredColumns?: NumColumns };
}

/** The heading column, or the whole width for the inputs */
type HeadingColumnProps =
    | {
        heading?: React.ReactNode;
        description?: React.ReactNode;
        info?: React.ReactNode;
        actions?: React.ReactNode;
        /** Shows an asterisk after the heading */
        required?: boolean;
        withFullWidth?: never;
    }
    | {
        heading?: never;
        description?: never;
        info?: never;
        actions?: never;
        required?: never;
        /** The inputs span the whole width, with no heading column */
        withFullWidth: true;
    };

export type Props = BaseProps & HeadingColumnProps;

/**
 * Related inputs with their heading and description beside them (above
 * them on narrow screens), as a group named by its heading. It is the
 * building unit of a FormSection. Without a heading the column stays
 * empty, so the inputs line up with those of the other groups;
 * `withFullWidth` gives them the whole width instead.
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
        error,
        children,
        layoutOptions,
    } = props;

    const headingId = useId();
    const { level, contextValue } = useNestedHeadingLevel('group');
    const parentHeadingLevel = useContext(HeadingLevelContext);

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

    return (
        <div
            role={heading ? 'group' : undefined}
            aria-labelledby={heading ? headingId : undefined}
            className={_cs(styles.fieldGroup, className)}
        >
            {withFullWidth ? inputs : (
                <ListLayout
                    layout="grid"
                    sidebar={{ position: 'start' }}
                    spacing="lg"
                >
                    <div
                        className={_cs(
                            styles.header,
                            headingColumnEmpty && styles.emptyHeader,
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
                    {inputs}
                </ListLayout>
            )}
        </div>
    );
}

export default FieldGroup;
