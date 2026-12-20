import {
    useContext,
    useId,
    useMemo,
} from 'react';

import FormStateContext, { type FormStateContextProps } from '#contexts/form-state';
import HeadingLevelContext from '#contexts/heading-level';
import ContainerLayout from '#next/base/ContainerLayout';
import ListLayout from '#next/base/ListLayout';
import getLayoutProps from '#next/base/ListLayout/layoutProps';
import type { ContentLayoutProps } from '#next/utils/container';
import { useNestedHeadingLevel } from '#next/utils/heading';

import FlavourHeading from '../FlavourHeading';

import styles from './styles.module.css';

interface BaseProps {
    className?: string;
    heading?: React.ReactNode;
    description?: React.ReactNode;
    info?: React.ReactNode;
    actions?: React.ReactNode;
    footer?: React.ReactNode;
    footerActions?: React.ReactNode;
    /** FieldGroups and inputs */
    children?: React.ReactNode;
    /** Disables every input inside; defaults to the surrounding form state */
    disabled?: boolean;
    /** Makes every input inside read-only; defaults to the surrounding form state */
    readOnly?: boolean;
}

export type Props = BaseProps & ContentLayoutProps;

/**
 * One block of a form step: its heading sits on a white well, and its
 * FieldGroups are stacked below. Inputs inside inherit `disabled`,
 * `readOnly` and the form look from it; a disabled section also wraps its
 * fields in a disabled <fieldset>, so the browser disables them too.
 */
function FormSection(props: Props) {
    const {
        className,
        heading,
        description,
        info,
        actions,
        footer,
        footerActions,
        children,
        disabled,
        readOnly,
        layout = 'block',
        layoutOptions,
    } = props;

    const headingId = useId();
    const parentHeadingLevel = useContext(HeadingLevelContext);
    // NOTE: a form section within a section, a card, a dialog or a group
    // steps down to the card look
    const headingVariant = (
        parentHeadingLevel.variant === 'section'
        || parentHeadingLevel.variant === 'category'
        || parentHeadingLevel.variant === 'card'
        || parentHeadingLevel.variant === 'group'
    ) ? 'card' : 'section';
    const { level, contextValue } = useNestedHeadingLevel(headingVariant);
    const parentFormState = useContext(FormStateContext);

    const formState = useMemo<FormStateContextProps>(() => ({
        disabled: disabled ?? parentFormState.disabled,
        readOnly: readOnly ?? parentFormState.readOnly,
        inputVariant: 'form',
    }), [disabled, readOnly, parentFormState]);

    // NOTE: the layout union pairs each layout with its options
    const contentLayoutProps = getLayoutProps(layout, layoutOptions);

    return (
        <FormStateContext.Provider value={formState}>
            <ContainerLayout
                // NOTE: a section even without a heading, which names it as a region;
                // switching the element would rebuild everything inside, such as a map
                as="section"
                aria-labelledby={heading ? headingId : undefined}
                className={className}
                heading={heading && (
                    <FlavourHeading
                        id={headingId}
                        level={level}
                        variant={headingVariant}
                        info={info}
                    >
                        {heading}
                    </FlavourHeading>
                )}
                description={description}
                actions={actions}
                withHeaderWell={!!heading}
                footer={footer}
                footerActions={footerActions}
            >
                {/* NOTE: always rendered, so the fields are not rebuilt when a
                save disables the section; an upload or an opened item inside
                would be lost */}
                <fieldset
                    className={styles.fieldset}
                    role="none"
                    disabled={formState.disabled}
                >
                    <ListLayout
                        // eslint-disable-next-line react/jsx-props-no-spreading
                        {...contentLayoutProps}
                        spacing="sm"
                    >
                        <HeadingLevelContext.Provider
                            value={heading ? contextValue : parentHeadingLevel}
                        >
                            {children}
                        </HeadingLevelContext.Provider>
                    </ListLayout>
                </fieldset>
            </ContainerLayout>
        </FormStateContext.Provider>
    );
}

export default FormSection;
