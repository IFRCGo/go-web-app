import { ShareLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    TableActions,
    useDialogState,
} from '@ifrc-go/ui/next';

import EapShareModal from '#components/domain/EapShareModal';
import MenuItem from '#components/next/MenuItem';

import i18n from './i18n.json';

interface Props {
    id: number;
    disabled?: boolean;
}

function EapShareActions(props: Props) {
    const { id, disabled } = props;

    const strings = useTranslation(i18n);
    const shareDialog = useDialogState();

    return (
        <>
            <TableActions>
                <MenuItem
                    name={undefined}
                    before={<ShareLineIcon />}
                    onClick={shareDialog.open}
                    disabled={disabled}
                >
                    {strings.shareDropDownLabel}
                </MenuItem>
            </TableActions>
            {shareDialog.isOpen && (
                <EapShareModal
                    onCancel={shareDialog.close}
                    onSuccess={shareDialog.close}
                    eapId={id}
                />
            )}
        </>
    );
}

export default EapShareActions;
