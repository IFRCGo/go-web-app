import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    DateRangeDisplay,
    Description,
    DrillDownItem,
    FactGroup,
    InlineView,
    ListItem,
    ListView,
    NumberDisplay,
    ProgressBar,
    ReducedListDisplay,
    Tag,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';

import { type GoApiResponse } from '#utils/restRequest';

import { getPeopleReachedInActivity } from '../useEmergencyProjectStats';

import i18n from './i18n.json';

type EmergencyProjectResponse = GoApiResponse<'/api/v2/emergency-project/'>;
type EmergencyProject = NonNullable<EmergencyProjectResponse['results']>[number];
type DistrictListItem = NonNullable<EmergencyProject['districts_details']>[number];
type SectorDetails = NonNullable<EmergencyProject['activities']>[number]['sector_details'];

function districtKeySelector(district: DistrictListItem) {
    return district.id;
}
function districtLabelSelector(district: DistrictListItem) {
    return district.name;
}

interface ProjectListItemProps {
    project: EmergencyProject;
    sectorDetails: SectorDetails;
}

function ProjectListItem(props: ProjectListItemProps) {
    const {
        project,
        sectorDetails,
    } = props;
    const strings = useTranslation(i18n);

    const nsName = project.activity_lead === 'national_society'
        ? project.reporting_ns_details?.society_name
        : project.deployed_eru_details?.eru_owner_details
            ?.national_society_country_details?.society_name;

    const relatedActivities = project.activities
        ?.filter((activity) => activity.sector === sectorDetails.id) ?? [];

    return (
        <ListItem
            heading={nsName}
            actions={(
                <Tag
                    label={project.status_display}
                    size="sm"
                />
            )}
            footer={(
                <DateRangeDisplay
                    startDate={project.start_date}
                    endDate={project.end_date}
                />
            )}
            details={relatedActivities.length > 0 && (
                <ListView
                    layout="block"
                    spacing="md"
                >
                    {relatedActivities.map((activity) => (
                        <FactGroup
                            key={activity.id}
                            heading={activity.action_details?.title ?? activity.custom_action}
                        >
                            <DataDisplay
                                label={strings.peopleReachedCountLabel}
                                value={getPeopleReachedInActivity(activity)}
                                valueType="number"
                                variant="strong-value"
                                surface="contrast"
                                textSize="sm"
                                withValueFirst
                            />
                            {activity.details && (
                                <Description
                                    variant="light"
                                    textSize="sm"
                                >
                                    {activity.details}
                                </Description>
                            )}
                        </FactGroup>
                    ))}
                </ListView>
            )}
        >
            {project.districts_details && (
                <Text textSize="sm">
                    <ReducedListDisplay
                        data={project.districts_details}
                        keySelector={districtKeySelector}
                        labelSelector={districtLabelSelector}
                        heading={strings.provinceOrRegion}
                    />
                </Text>
            )}
        </ListItem>
    );
}

interface Props {
    name: string;
    sectorDetails: SectorDetails;
    projects: EmergencyProject[];
    /** The most activities any sector has, the full length of the bars */
    maxProjectCount: number;
    open: boolean;
    onOpen: (name: string) => void;
    onBack: (name: string) => void;
}

function ActivityDetail(props: Props) {
    const {
        name,
        sectorDetails,
        projects,
        maxProjectCount,
        open,
        onOpen,
        onBack,
    } = props;

    const strings = useTranslation(i18n);

    const projectCount = projects.length;
    const completeProjectCount = projects.filter(
        (project) => project.status === 'complete',
    ).length;

    return (
        <DrillDownItem
            name={name}
            heading={sectorDetails.title}
            summary={(
                // NOTE: the count keeps a set share, so the bars line up down the list
                <ListView
                    layout="grid"
                    spacing="xs"
                    layoutOptions={{ columnProportions: [3, 1], alignItems: 'center' }}
                >
                    <ProgressBar
                        value={projectCount}
                        totalValue={maxProjectCount}
                        variant="primary"
                    />
                    <NumberDisplay value={projectCount} />
                </ListView>
            )}
            description={open && (
                <InlineView
                    spacing="sm"
                    wrapBreakpoint="none"
                    after={(
                        <Text
                            textSize="sm"
                            variant="light"
                        >
                            {resolveToString(
                                strings.completedProjectsSummary,
                                {
                                    totalProjects: projectCount,
                                    completeProjectCount,
                                },
                            )}
                        </Text>
                    )}
                >
                    <ProgressBar
                        value={completeProjectCount}
                        totalValue={projectCount}
                    />
                </InlineView>
            )}
            open={open}
            onOpen={onOpen}
            onBack={onBack}
        >
            <ListView
                layout="block"
                spacing="sm"
                layoutOptions={{ withSeparators: true }}
            >
                {projects.map((project) => (
                    <ProjectListItem
                        key={project.id}
                        project={project}
                        sectorDetails={sectorDetails}
                    />
                ))}
            </ListView>
        </DrillDownItem>
    );
}

export default ActivityDetail;
