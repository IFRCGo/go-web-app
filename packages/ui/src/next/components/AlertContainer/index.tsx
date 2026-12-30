import {
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from 'react';
import {
    _cs,
    isNotDefined,
} from '@togglecorp/fujs';

import AlertContext, {
    type AlertParams,
    type AlertType,
} from '#contexts/alert';
import Portal from '#next/base/Portal';
import {
    getTopModal,
    raisePopover,
    subscribeModals,
} from '#next/utils/topLayer';
import type { StatusType } from '#utils/style';

import Alert from '../Alert';

import styles from './styles.module.css';

const DEFAULT_DISMISS_DURATION = 5000;

function getNoModal() {
    return undefined;
}

// NOTE: the shared alert context still uses the v2 names
const alertTypeToStatus: Record<AlertType, StatusType> = {
    success: 'positive',
    info: 'information',
    warning: 'warning',
    danger: 'negative',
};

interface ToastProps {
    alert: AlertParams;
    leaving: boolean;
    /** How many of the toasts above it are staying */
    depth: number;
    onClose: (name: string) => void;
    onLeave: (name: string) => void;
}

/** A toast in a slot that opens as it arrives and closes as it leaves */
function Toast(props: ToastProps) {
    const {
        alert,
        leaving,
        depth,
        onClose,
        onLeave,
    } = props;

    const slotRef = useRef<HTMLDivElement>(null);

    // NOTE: the toast stays until its slot has closed; without animations
    // (reduced motion) there is nothing to wait for
    useEffect(() => {
        const slot = slotRef.current;
        if (!leaving || isNotDefined(slot)) {
            return undefined;
        }
        let cancelled = false;
        Promise.allSettled(slot.getAnimations().map((animation) => animation.finished))
            .then(() => {
                if (!cancelled) {
                    onLeave(alert.name);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [leaving, alert.name, onLeave]);

    return (
        <div
            ref={slotRef}
            className={_cs(styles.slot, leaving && styles.leaving)}
            style={{ '--depth': depth } as React.CSSProperties}
            inert={leaving}
        >
            {alert.nonDismissable ? (
                <Alert
                    name={alert.name}
                    variant="toast"
                    status={alertTypeToStatus[alert.variant]}
                    heading={alert.title}
                    description={alert.description}
                    debugMessage={alert.debugMessage}
                    withoutCloseButton
                />
            ) : (
                <Alert
                    name={alert.name}
                    variant="toast"
                    status={alertTypeToStatus[alert.variant]}
                    heading={alert.title}
                    description={alert.description}
                    debugMessage={alert.debugMessage}
                    onClose={onClose}
                />
            )}
        </div>
    );
}

export interface Props {
    className?: string;
}

/**
 * Shows the alerts from the alert context as toasts at the top of the
 * window, the newest first, and dismisses each after its duration. Mount it
 * once in the app.
 */
function AlertContainer(props: Props) {
    const { className } = props;
    const { alerts, removeAlert } = useContext(AlertContext);
    const timeouts = useRef<Record<string, number>>({});
    const containerRef = useRef<HTMLDivElement>(null);
    const [leavingNames, setLeavingNames] = useState<string[]>([]);

    // NOTE: the browser blocks everything outside an open modal dialog, so
    // the toasts move into it to stay usable and announced
    const topModal = useSyncExternalStore(subscribeModals, getTopModal, getNoModal);

    // NOTE: toasts live in the top layer; raising them again on every change
    // keeps them above a dialog opened in the same update
    useEffect(() => {
        raisePopover(containerRef.current);
    }, [alerts, topModal]);

    const dismiss = useCallback((name: string) => {
        window.clearTimeout(timeouts.current[name]);
        delete timeouts.current[name];
        setLeavingNames((prevNames) => (
            prevNames.includes(name) ? prevNames : [...prevNames, name]
        ));
    }, []);

    useEffect(() => {
        alerts.filter((alert) => !alert.nonDismissable).forEach((alert) => {
            if (timeouts.current[alert.name]) {
                return;
            }
            timeouts.current[alert.name] = window.setTimeout(
                () => dismiss(alert.name),
                alert.duration ?? DEFAULT_DISMISS_DURATION,
            );
        });
    }, [alerts, dismiss]);

    const handleLeave = useCallback((name: string) => {
        setLeavingNames((prevNames) => prevNames.filter((prevName) => prevName !== name));
        removeAlert(name);
    }, [removeAlert]);

    if (alerts.length === 0) {
        return null;
    }

    const newestFirst = [...alerts].reverse();
    const isStaying = (alert: AlertParams) => !leavingNames.includes(alert.name);

    return (
        <Portal container={topModal}>
            <div
                ref={containerRef}
                popover="manual"
                className={_cs(styles.alertContainer, className)}
            >
                {newestFirst.map((alert, index) => (
                    <Toast
                        key={alert.name}
                        alert={alert}
                        leaving={!isStaying(alert)}
                        depth={newestFirst.slice(0, index).filter(isStaying).length}
                        onClose={dismiss}
                        onLeave={handleLeave}
                    />
                ))}
            </div>
        </Portal>
    );
}

export default AlertContainer;
