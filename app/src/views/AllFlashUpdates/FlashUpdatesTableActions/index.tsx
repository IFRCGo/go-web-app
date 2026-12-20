import {
    PencilFillIcon,
    ShareBoxLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { TableActions } from '@ifrc-go/ui/next';

import MenuItem from '#components/next/MenuItem';

import i18n from './i18n.json';

export interface Props {
    flashUpdateId: number;
}

function FlashUpdatesTableActions(props: Props) {
    const {
        flashUpdateId,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <TableActions>
            <MenuItem
                to="flashUpdateFormDetails"
                urlParams={{ flashUpdateId }}
                before={<ShareBoxLineIcon />}
            >
                {strings.flashUpdateViewDetails}
            </MenuItem>
            <MenuItem
                to="flashUpdateFormEdit"
                urlParams={{ flashUpdateId }}
                before={<PencilFillIcon />}
            >
                {strings.flashUpdateEdit}
            </MenuItem>
        </TableActions>
    );
}

export default FlashUpdatesTableActions;
