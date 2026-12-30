import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createNumberColumn,
    createStringColumn,
    Table,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';

import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type GetCountryPlanResponse = GoApiResponse<'/api/v2/country-plan/{country}/'>;
type StrategicPriority = NonNullable<GetCountryPlanResponse['strategic_priorities']>[number];

interface Props {
    priorityData?: GetCountryPlanResponse['strategic_priorities'];
}

function StrategicPrioritiesTable(props: Props) {
    const { priorityData } = props;

    const strings = useTranslation(i18n);

    const columns = useMemo(
        () => ([
            createStringColumn<StrategicPriority, number>(
                'title',
                strings.countryPlanStrategicPriority,
                (strategic) => strategic?.type_display,
            ),
            createNumberColumn<StrategicPriority, number>(
                'priority',
                strings.countryPlanKeyFigurePeopleTargeted,
                (strategic) => strategic?.people_targeted,
            ),
        ]),
        [
            strings.countryPlanStrategicPriority,
            strings.countryPlanKeyFigurePeopleTargeted,
        ],
    );

    return (
        <Table
            data={priorityData}
            columns={columns}
            keySelector={numericIdSelector}
        />
    );
}

export default StrategicPrioritiesTable;
