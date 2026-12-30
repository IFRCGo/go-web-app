import {
    CopyLineIcon,
    PencilFillIcon,
    ShareBoxLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { TableActions } from '@ifrc-go/ui/next';

import MenuItem from '#components/next/MenuItem';

import i18n from './i18n.json';

export interface Props {
    activityId: number;
}

function AllThreeWActivityTableActions(props: Props) {
    const {
        activityId,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <TableActions>
            <MenuItem
                to="threeWActivityDetail"
                urlParams={{ activityId }}
                before={<ShareBoxLineIcon />}
            >
                {strings.threeWActivityViewDetails}
            </MenuItem>
            <MenuItem
                to="threeWActivityEdit"
                urlParams={{ activityId }}
                before={<PencilFillIcon />}
            >
                {strings.threeWActivityEdit}
            </MenuItem>
            <MenuItem
                to="newThreeWActivity"
                state={{ activityId }}
                before={<CopyLineIcon />}
            >
                {strings.threeWActivityDuplicate}
            </MenuItem>
        </TableActions>
    );
}

export default AllThreeWActivityTableActions;
