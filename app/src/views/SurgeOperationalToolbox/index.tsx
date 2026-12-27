import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    Heading,
    ListView,
    Section,
    TabPage,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import OperationalTimeline from '#components/domain/OperationalTimeline';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <TabPage>
            <ListView
                layout="block"
                spacing="sm"
                layoutOptions={{ align: 'center' }}
            >
                <Heading variant="section">
                    {strings.operationalToolboxHeading}
                </Heading>
                <Description variant="medium">
                    {strings.operationalToolboxSubHeading}
                </Description>
            </ListView>
            <Section
                heading={strings.overviewHeading}
                description={(
                    <ListView
                        layout="block"
                        spacing="xs"
                    >
                        <Description textSize="md">
                            {strings.overviewIntroOne}
                        </Description>
                        <Description textSize="md">
                            {strings.overviewIntroTwo}
                        </Description>
                        <Description textSize="md">
                            {resolveToComponent(
                                strings.overviewFeedback,
                                {
                                    emailOne: (
                                        <Link
                                            href="mailto:antoine.belair@ifrc.org"
                                            variant="underline"
                                        >
                                            antoine.belair@ifrc.org
                                        </Link>
                                    ),
                                    emailTwo: (
                                        <Link
                                            href="mailto:marshal.mukuvare@ifrc.org"
                                            variant="underline"
                                        >
                                            marshal.mukuvare@ifrc.org
                                        </Link>
                                    ),
                                },
                            )}
                        </Description>
                    </ListView>
                )}
            >
                <OperationalTimeline />
            </Section>
        </TabPage>
    );
}

Component.displayName = 'SurgeOperationalToolbox';
