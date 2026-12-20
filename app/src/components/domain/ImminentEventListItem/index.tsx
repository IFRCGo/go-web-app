import {
    DrillDownItem,
    ListView,
} from '@ifrc-go/ui/next';

interface Props {
    className?: string;
    eventId: number | string;
    /** The hazard, as its marker shows on the map */
    icon?: React.ReactNode;
    heading: React.ReactNode;
    /** Right after the name in the list, such as the hazard type */
    headingSuffix?: React.ReactNode;
    /** The facts under the name (ImminentEventMetaItems) */
    description: React.ReactNode;
    /** Open: the event takes the whole panel, its name as the panel's heading */
    expanded: boolean;
    onExpandClick: (eventId: number | string) => void;
    children?: React.ReactNode;
}

function ImminentEventListItem(props: Props) {
    const {
        eventId,
        className,
        icon,
        heading,
        headingSuffix,
        description,
        expanded,
        onExpandClick,
        children,
    } = props;

    const facts = (
        <ListView
            spacing="sm"
            layoutOptions={{ wrap: true }}
        >
            {description}
        </ListView>
    );

    return (
        <DrillDownItem
            className={className}
            name={eventId}
            icon={icon}
            heading={heading ?? '--'}
            headingSuffix={headingSuffix}
            description={facts}
            open={expanded}
            onOpen={onExpandClick}
            onBack={onExpandClick}
        >
            {children}
        </DrillDownItem>
    );
}

export default ImminentEventListItem;
