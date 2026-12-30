import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    ListView,
    Section,
    TabPage,
    Tag,
} from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import { type OrganizationType } from '#utils/constants';
import { type EmergencyOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const {
        emergencyResponse,
        emergencyResponsePending,
    } = useOutletContext<EmergencyOutletContext>();

    const strings = useTranslation(i18n);

    const latestFieldReport = emergencyResponse?.field_report;

    const titleByOrganizationMap: Record<OrganizationType, string> = {
        NTLS: strings.nationalSocietyTitle,
        FDRN: strings.ifrcTitle,
        PNS: strings.otherRCRCActorsTitle,
        GOV: strings.govTitle,
    };

    return (
        <TabPage pending={emergencyResponsePending}>
            <Section
                heading={strings.actionsTakenSectionTitle}
                empty={isNotDefined(latestFieldReport)
                    || isNotDefined(latestFieldReport.actions_taken)
                    || latestFieldReport.actions_taken.length === 0}
            >
                {latestFieldReport?.actions_taken?.map((actionTaken) => (
                    <Section
                        key={actionTaken.id}
                        heading={titleByOrganizationMap[actionTaken.organization]}
                        surface="contrast"
                    >
                        <ListView
                            spacing="sm"
                            layoutOptions={{ wrap: true }}
                        >
                            {actionTaken.actions_details?.map((action) => (
                                <Tag
                                    key={action.id}
                                    label={action.name}
                                />
                            ))}
                        </ListView>
                        <Description>
                            {actionTaken.summary}
                        </Description>
                    </Section>
                ))}
            </Section>
        </TabPage>
    );
}

Component.displayName = 'EmergencyActions Summary';
