import ListLayout from '#next/base/ListLayout';

export interface Props {
    className?: string;
    /** DrillDownItems, or the one that is open */
    children?: React.ReactNode;
}

/**
 * A list of items that each open into their details in its place, such as
 * the events or sectors in a panel beside a map; the items sit close together
 */
function DrillDownList(props: Props) {
    const {
        className,
        children,
    } = props;

    return (
        <ListLayout
            className={className}
            layout="block"
            spacing="4xs"
            // NOTE: the items have visible edges, so the gap needs no text correction
            withoutSpacingOpticalCorrection
        >
            {children}
        </ListLayout>
    );
}

export default DrillDownList;
