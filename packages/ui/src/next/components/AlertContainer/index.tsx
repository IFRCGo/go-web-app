import {
    useCallback,
    useContext,
    useEffect,
    useRef,
    useSyncExternalStore,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import AlertContext, { type AlertType } from '#contexts/alert';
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

export interface Props {
    className?: string;
}

/**
 * Shows the alerts from the alert context as toasts at the top of the
 * window and dismisses each after its duration. Mount it once in the app.
 */
function AlertContainer(props: Props) {
    const { className } = props;
    const { alerts, removeAlert } = useContext(AlertContext);
    const timeouts = useRef<Record<string, number>>({});
    const containerRef = useRef<HTMLDivElement>(null);

    // NOTE: the browser blocks everything outside an open modal dialog, so
    // the toasts move into it to stay usable and announced
    const topModal = useSyncExternalStore(subscribeModals, getTopModal, getNoModal);

    // NOTE: toasts live in the top layer; raising them again on every change
    // keeps them above a dialog opened in the same update
    useEffect(() => {
        raisePopover(containerRef.current);
    }, [alerts, topModal]);

    useEffect(() => {
        alerts.filter((alert) => !alert.nonDismissable).forEach((alert) => {
            if (timeouts.current[alert.name]) {
                return;
            }
            timeouts.current[alert.name] = window.setTimeout(() => {
                removeAlert(alert.name);
                delete timeouts.current[alert.name];
            }, alert.duration ?? DEFAULT_DISMISS_DURATION);
        });
    }, [alerts, removeAlert]);

    const handleClose = useCallback((name: string) => {
        window.clearTimeout(timeouts.current[name]);
        delete timeouts.current[name];
        removeAlert(name);
    }, [removeAlert]);

    if (alerts.length === 0) {
        return null;
    }

    return (
        <Portal container={topModal}>
            <div
                ref={containerRef}
                popover="manual"
                className={_cs(styles.alertContainer, className)}
            >
                {alerts.map((alert) => (
                    alert.nonDismissable ? (
                        <Alert
                            key={alert.name}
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
                            key={alert.name}
                            name={alert.name}
                            variant="toast"
                            status={alertTypeToStatus[alert.variant]}
                            heading={alert.title}
                            description={alert.description}
                            debugMessage={alert.debugMessage}
                            onClose={handleClose}
                        />
                    )
                ))}
            </div>
        </Portal>
    );
}

export default AlertContainer;
