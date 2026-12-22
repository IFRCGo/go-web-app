import { useState } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Tab,
    TabList,
    Tabs,
} from '@ifrc-go/ui/next';

import MonthlyChart from './MonthlyChart';
import YearlyChart from './YearlyChart';

import i18n from './i18n.json';

type ChartView = 'yearly' | 'monthly';

interface Props {
    regionId?: number;
}

function AppealsOverYearsChart(props: Props) {
    const { regionId } = props;
    const strings = useTranslation(i18n);

    const [view, setView] = useState<ChartView>('yearly');
    const [year, setYear] = useState(() => new Date().getFullYear());

    const viewSwitch = (
        <TabList>
            <Tab name="yearly">{strings.appealsOverYearsChartYearlyLabel}</Tab>
            <Tab name="monthly">{strings.appealsOverYearsChartMonthlyLabel}</Tab>
        </TabList>
    );

    return (
        <Tabs
            value={view}
            onChange={setView}
            variant="view"
        >
            {view === 'yearly' ? (
                <YearlyChart
                    regionId={regionId}
                    viewSwitch={viewSwitch}
                />
            ) : (
                <MonthlyChart
                    // NOTE: a new year starts with its own first month selected
                    key={year}
                    year={year}
                    onYearChange={setYear}
                    regionId={regionId}
                    viewSwitch={viewSwitch}
                />
            )}
        </Tabs>
    );
}

export default AppealsOverYearsChart;
