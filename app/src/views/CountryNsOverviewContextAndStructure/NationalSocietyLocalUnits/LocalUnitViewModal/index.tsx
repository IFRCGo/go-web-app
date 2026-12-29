import { useTranslation } from '@ifrc-go/ui/hooks';
import { Dialog } from '@ifrc-go/ui/next';

import { type PartialLocalUnits } from '../LocalUnitsFormModal/schema';
import LocalUnitView from '../LocalUnitView';

import i18n from './i18n.json';

interface Props {
    footerActions: React.ReactNode;
    children: React.ReactNode;
    onClose: () => void;
    localUnitId: number | undefined;
    locallyChangedValue?: PartialLocalUnits;
}

function LocalUnitViewModal(props: Props) {
    const {
        footerActions,
        onClose,
        locallyChangedValue,
        localUnitId,
        children,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <Dialog
            heading={strings.confirmChangesModalHeading}
            description={strings.confirmChangesContentQuestion}
            onClose={onClose}
            withoutCloseOnEscape
            footerActions={footerActions}
        >
            <LocalUnitView
                localUnitId={localUnitId}
                locallyChangedValue={locallyChangedValue}
            />
            {children}
        </Dialog>
    );
}

export default LocalUnitViewModal;
