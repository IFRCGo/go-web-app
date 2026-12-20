import { TabPage } from '@ifrc-go/ui/next';

import WikiLink from '#components/next/WikiLink';

import NationalSocietyDevelopmentInitiatives from './NationalSocietyDevelopmentInitiatives';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    return (
        <TabPage actions={<WikiLink pathName="user_guide/Country_Pages#ns-activities" />}>
            <NationalSocietyDevelopmentInitiatives />
        </TabPage>
    );
}

Component.displayName = 'CountryNsOverviewActivities';
