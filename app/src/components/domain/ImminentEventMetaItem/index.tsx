import {
    ListView,
    Text,
} from '@ifrc-go/ui/next';

interface Props {
    icon?: React.ReactNode;
    children: React.ReactNode;
}

/**
 * One fact in the row under an imminent event's name: its type, place or
 * dates, muted so the name leads, and cut short when it runs out of room
 */
function ImminentEventMetaItem(props: Props) {
    const {
        icon,
        children,
    } = props;

    return (
        <ListView
            spacing="4xs"
            layoutOptions={{ alignItems: 'center' }}
        >
            {icon && (
                <Text
                    variant="light"
                    textSize="sm"
                >
                    {icon}
                </Text>
            )}
            <Text
                variant="light"
                textSize="sm"
                withEllipsis
            >
                {children}
            </Text>
        </ListView>
    );
}

export default ImminentEventMetaItem;
