import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import useAlert from '#hooks/useAlert';

import i18n from './i18n.json';

/**
 * Shows a pop-up when a save is stopped by errors in the form, which are
 * shown beside their fields and marked on their tabs
 */
function useValidationErrorAlert() {
    const alert = useAlert();
    const strings = useTranslation(i18n);

    return useCallback(
        () => {
            alert.show(
                strings.formErrorAlertFallbackMessage,
                { variant: 'danger' },
            );
        },
        [alert, strings.formErrorAlertFallbackMessage],
    );
}

export default useValidationErrorAlert;
