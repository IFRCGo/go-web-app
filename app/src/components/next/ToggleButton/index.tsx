import { RawButton } from '@ifrc-go/ui/next/base';

interface Props<NAME> {
    /** Passed to onClick */
    name: NAME;
    /** Whether the option it turns on is on, announced as pressed */
    pressed: boolean;
    onClick: (name: NAME) => void;
    /** The visible content; it shows the pressed state itself */
    children: React.ReactNode;
    elementRef?: React.Ref<HTMLButtonElement>;
}

/** A bare button around content that turns an option on and off, such as a chart as a filter */
function ToggleButton<const NAME>(props: Props<NAME>) {
    const {
        name,
        pressed,
        onClick,
        children,
        elementRef,
    } = props;

    // FIXME: the exposed library has no toggle button (aria-pressed), so this is
    // built from RawButton
    return (
        <RawButton
            name={name}
            elementRef={elementRef}
            onClick={onClick}
            aria-pressed={pressed}
        >
            {children}
        </RawButton>
    );
}

export default ToggleButton;
