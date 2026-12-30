import { useMemo } from 'react';
import { CheckboxCircleLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createElementColumn,
    createStringColumn,
    Section,
    SourceDisplay,
    Table,
    Text,
} from '@ifrc-go/ui/next';
import { numericKeySelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
    listToMap,
    mapToList,
    unique,
} from '@togglecorp/fujs';

import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type GetCountryPlanResponse = GoApiResponse<'/api/v2/country-plan/{country}/'>;

interface IconProps {
    shouldShow: boolean;
}

function Icon(props: IconProps) {
    const { shouldShow } = props;

    if (!shouldShow) {
        return null;
    }

    return (
        <Text
            status="negative"
            textSize="xl"
        >
            <CheckboxCircleLineIcon />
        </Text>
    );
}

interface Props {
    pending?: boolean;
    membershipData: GetCountryPlanResponse['membership_coordinations'] | undefined;
}

function MembershipCoordinationTable(props: Props) {
    const {
        membershipData,
        pending = false,
    } = props;

    const strings = useTranslation(i18n);

    const tableData = useMemo(
        () => {
            if (isNotDefined(membershipData)) {
                return undefined;
            }

            const membershipWithUniqueSectors = unique(
                membershipData,
                (membership) => membership.sector,
            );

            const nationalSocieties = mapToList(
                listToGroupList(
                    // NOTE: entries with null ids are included
                    // to include all the sectors so we can ignore
                    // them here
                    membershipData.filter(
                        (membership) => isDefined(membership.id),
                    ),
                    (membership) => membership.national_society,
                ),
                (membershipList, key) => ({
                    key: Number(key),
                    national_society: membershipList[0]?.national_society,
                    national_society_name: membershipList[0]?.national_society_name,
                    sectors: listToMap(
                        membershipList,
                        (membership) => membership.sector,
                        () => true,
                    ),
                }),
            );

            type NationalSocietyElement = (typeof nationalSocieties)[number];
            const columns = [
                createStringColumn<NationalSocietyElement, number>(
                    'national_society_name',
                    strings.membershipCoordinationTableNameOfPNS,
                    (item) => item.national_society_name,
                ),
                ...membershipWithUniqueSectors.map(
                    (membership) => (
                        createElementColumn<NationalSocietyElement, number, IconProps>(
                            membership.sector,
                            membership.sector_display,
                            Icon,
                            (_, item) => ({
                                shouldShow: item.sectors[membership.sector] ?? false,
                            }),
                        )
                    ),
                ),
            ];

            return {
                membershipWithUniqueSectors,
                nationalSocieties,
                columns,
            };
        },
        [strings.membershipCoordinationTableNameOfPNS, membershipData],
    );

    if (!tableData) {
        return null;
    }

    return (
        <Section
            heading={strings.membershipCoordinationTableTitle}
            pending={pending}
            footerActions={(
                <SourceDisplay>
                    {strings.unifiedPlanning}
                </SourceDisplay>
            )}
        >
            <Table
                caption={strings.membershipCoordinationTableTitle}
                data={tableData.nationalSocieties}
                columns={tableData.columns}
                keySelector={numericKeySelector}
            />
        </Section>
    );
}

export default MembershipCoordinationTable;
