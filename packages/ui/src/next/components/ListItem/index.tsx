import {
    useId,
    useState,
} from 'react';

import HeadingLevelContext from '#contexts/heading-level';
import InlineLayout from '#next/base/InlineLayout';
import ListLayout from '#next/base/ListLayout';
import TextLayout from '#next/base/TextLayout';
import { useNestedHeadingLevel } from '#next/utils/heading';

import Heading from '../Heading';
import MoreToggle from '../MoreToggle';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    heading: React.ReactNode;
    /** On the heading row, such as a status tag */
    actions?: React.ReactNode;
    /** Under the heading */
    children?: React.ReactNode;
    /** The last row, in small light text, such as the dates */
    footer?: React.ReactNode;
    /** Shown on demand; the More toggle ends the item, so it follows the details when open */
    details?: React.ReactNode;
}

/**
 * One record of a list with separators: the flat counterpart of a Card,
 * for records inside a panel or a card. Its details open below it.
 */
function ListItem(props: Props) {
    const {
        className,
        heading,
        actions,
        children,
        footer,
        details,
    } = props;

    const detailsId = useId();
    const [expanded, setExpanded] = useState(false);
    const { level, contextValue } = useNestedHeadingLevel('group');

    const toggle = details && (
        <MoreToggle
            className={styles.toggle}
            expanded={expanded}
            onExpandedChange={setExpanded}
            controls={detailsId}
        />
    );

    return (
        <ListLayout
            className={className}
            layout="block"
            spacing="xs"
        >
            <InlineLayout
                wrapBreakpoint="none"
                after={actions && (
                    <ListLayout
                        layout="inline"
                        spacing="sm"
                        wrap
                    >
                        {actions}
                    </ListLayout>
                )}
            >
                <Heading
                    level={level}
                    variant="group"
                >
                    {heading}
                </Heading>
            </InlineLayout>
            <HeadingLevelContext.Provider value={contextValue}>
                {children}
            </HeadingLevelContext.Provider>
            {/* NOTE: one toggle, which the grid puts after the footer, or after
            the details when they show, so it keeps focus when clicked */}
            {(footer || details) && (
                <div className={styles.end}>
                    {footer && (
                        <TextLayout
                            as="div"
                            textSize="sm"
                            textColor="light"
                        >
                            {footer}
                        </TextLayout>
                    )}
                    {details && (
                        <div
                            id={detailsId}
                            className={styles.details}
                            hidden={!expanded}
                        >
                            <HeadingLevelContext.Provider value={contextValue}>
                                {details}
                            </HeadingLevelContext.Provider>
                        </div>
                    )}
                    {toggle}
                </div>
            )}
        </ListLayout>
    );
}

export default ListItem;
