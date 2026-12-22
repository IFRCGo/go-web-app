import { useOutletContext } from 'react-router-dom';
import { HumanResourcesIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    DataDisplay,
    DataDisplayList,
    Dialog,
    Heading,
    ListView,
    Message,
    NumberDisplay,
    ProgressBar,
    Section,
    SourceDisplay,
    Tooltip,
} from '@ifrc-go/ui/next';
import {
    getPercentage,
    maxSafe,
    resolveToString,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { COLOR_PRIMARY_RED } from '#utils/constants';
import { type CountryOutletContext } from '#utils/outletContext';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';
import styles from './styles.module.css';

const percentageFormatOptions = {
    maximumFractionDigits: 1,
    suffix: '%',
};

interface YearInfoProps {
    year: number | undefined | null;
}

function YearInfo(props: YearInfoProps) {
    const { year } = props;

    const strings = useTranslation(i18n);

    return (
        <DataDisplay
            label={strings.nationalSocietyDataYearLabel}
            value={year}
            variant="plain"
        />
    );
}

interface Props {
    databankResponse: GoApiResponse<'/api/v2/country/{id}/databank/'> | undefined;
    pending?: boolean;
    errored?: boolean;
}

function NationalSocietyIndicators(props: Props) {
    const strings = useTranslation(i18n);
    const { countryResponse } = useOutletContext<CountryOutletContext>();
    const {
        databankResponse,
        pending,
        errored,
    } = props;
    const [
        showStaffDisaggregation,
        {
            setTrue: setShowStaffDisaggregationTrue,
            setFalse: setShowStaffDisaggregationFalse,
        },
    ] = useBooleanState(false);
    const [
        showVolunteerDisaggregation,
        {
            setTrue: setShowVolunteerDisaggregationTrue,
            setFalse: setShowVolunteerDisaggregationFalse,
        },
    ] = useBooleanState(false);

    if (isNotDefined(databankResponse)) {
        return (pending || errored) ? (
            <Section
                heading={strings.nationalSocietyIndicatorsTitle}
                pending={pending}
                errored={errored}
            />
        ) : null;
    }

    const {
        fdrs_branches,
        fdrs_branches_data_year,
        fdrs_expenditures,
        fdrs_expenditures_data_year,
        fdrs_female_staff_age_18_29,
        fdrs_female_staff_age_30_39,
        fdrs_female_staff_age_40_49,
        fdrs_female_staff_age_50_59,
        fdrs_female_staff_age_60_69,
        fdrs_female_staff_age_70_79,
        fdrs_female_staff_age_80,
        fdrs_female_volunteer_age_13_17,
        fdrs_female_volunteer_age_18_29,
        fdrs_female_volunteer_age_30_39,
        fdrs_female_volunteer_age_40_49,
        fdrs_female_volunteer_age_50_59,
        fdrs_female_volunteer_age_60_69,
        fdrs_female_volunteer_age_6_12,
        fdrs_female_volunteer_age_70_79,
        fdrs_female_volunteer_age_80,
        fdrs_income,
        fdrs_income_data_year,
        fdrs_male_staff_age_18_29,
        fdrs_male_staff_age_30_39,
        fdrs_male_staff_age_40_49,
        fdrs_male_staff_age_50_59,
        fdrs_male_staff_age_60_69,
        fdrs_male_staff_age_70_79,
        fdrs_male_staff_age_80,
        fdrs_male_volunteer_age_13_17,
        fdrs_male_volunteer_age_18_29,
        fdrs_male_volunteer_age_30_39,
        fdrs_male_volunteer_age_40_49,
        fdrs_male_volunteer_age_50_59,
        fdrs_male_volunteer_age_60_69,
        fdrs_male_volunteer_age_6_12,
        fdrs_male_volunteer_age_70_79,
        fdrs_male_volunteer_age_80,
        fdrs_staff_age_18_29,
        fdrs_staff_data_year,
        fdrs_staff_total,
        fdrs_trained_in_first_aid,
        fdrs_trained_in_first_aid_data_year,
        fdrs_volunteer_age_13_17,
        fdrs_volunteer_age_18_29,
        fdrs_volunteer_age_6_12,
        fdrs_volunteer_data_year,
        fdrs_volunteer_total,
        founded_date,
    } = databankResponse;

    const volunteerDisaggregation = [
        {
            label: '6-12',
            male: fdrs_male_volunteer_age_6_12,
            female: fdrs_female_volunteer_age_6_12,
        },
        {
            label: '13-17',
            male: fdrs_male_volunteer_age_13_17,
            female: fdrs_female_volunteer_age_13_17,
        },
        {
            label: '18-29',
            male: fdrs_male_volunteer_age_18_29,
            female: fdrs_female_volunteer_age_18_29,
        },
        {
            label: '30-39',
            male: fdrs_male_volunteer_age_30_39,
            female: fdrs_female_volunteer_age_30_39,
        },
        {
            label: '40-49',
            male: fdrs_male_volunteer_age_40_49,
            female: fdrs_female_volunteer_age_40_49,
        },
        {
            label: '50-59',
            male: fdrs_male_volunteer_age_50_59,
            female: fdrs_female_volunteer_age_50_59,
        },
        {
            label: '60-69',
            male: fdrs_male_volunteer_age_60_69,
            female: fdrs_female_volunteer_age_60_69,
        },
        {
            label: '70-79',
            male: fdrs_male_volunteer_age_70_79,
            female: fdrs_female_volunteer_age_70_79,
        },
        {
            label: '80+',
            male: fdrs_male_volunteer_age_80,
            female: fdrs_female_volunteer_age_80,
        },
    ];

    const staffDisaggregation = [
        {
            label: '18-29',
            male: fdrs_male_staff_age_18_29,
            female: fdrs_female_staff_age_18_29,
        },
        {
            label: '30-39',
            male: fdrs_male_staff_age_30_39,
            female: fdrs_female_staff_age_30_39,
        },
        {
            label: '40-49',
            male: fdrs_male_staff_age_40_49,
            female: fdrs_female_staff_age_40_49,
        },
        {
            label: '50-59',
            male: fdrs_male_staff_age_50_59,
            female: fdrs_female_staff_age_50_59,
        },
        {
            label: '60-69',
            male: fdrs_male_staff_age_60_69,
            female: fdrs_female_staff_age_60_69,
        },
        {
            label: '70-79',
            male: fdrs_male_staff_age_70_79,
            female: fdrs_female_staff_age_70_79,
        },
        {
            label: '80+',
            male: fdrs_male_staff_age_80,
            female: fdrs_female_staff_age_80,
        },
    ];

    const totalMaleVolunteer = sumSafe(volunteerDisaggregation.map(({ male }) => male));
    const maxMaleVolunteer = maxSafe(volunteerDisaggregation.map(({ male }) => male));
    const totalFemaleVolunteer = sumSafe(volunteerDisaggregation.map(({ female }) => female));
    const maxFemaleVolunteer = maxSafe(volunteerDisaggregation.map(({ female }) => female));
    const totalVolunteerDisaggregation = sumSafe([totalMaleVolunteer, totalFemaleVolunteer]);
    const maxVolunteerInDisaggregation = maxSafe([maxMaleVolunteer, maxFemaleVolunteer]);

    const totalMaleStaff = sumSafe(staffDisaggregation.map(({ male }) => male));
    const maxMaleStaff = maxSafe(staffDisaggregation.map(({ male }) => male));
    const totalFemaleStaff = sumSafe(staffDisaggregation.map(({ female }) => female));
    const maxFemaleStaff = maxSafe(staffDisaggregation.map(({ female }) => female));
    const totalStaffDisaggregation = sumSafe([totalMaleStaff, totalFemaleStaff]);
    const maxStaffInDisaggregation = maxSafe([maxMaleStaff, maxFemaleStaff]);

    let youthValue = sumSafe([
        fdrs_volunteer_age_6_12,
        fdrs_volunteer_age_13_17,
        fdrs_volunteer_age_18_29,
        fdrs_staff_age_18_29,
    ]);
    if (isDefined(totalVolunteerDisaggregation) || isDefined(totalStaffDisaggregation)) {
        youthValue = youthValue ?? 0;
    }

    // NOTE: the data year shows only for a value that is defined
    const getYearInfo = (
        value: number | undefined | null,
        year: number | undefined | null,
    ) => (
        isDefined(value) && isDefined(year) ? <YearInfo year={year} /> : undefined
    );

    return (
        <Section
            heading={strings.nationalSocietyIndicatorsTitle}
            actions={isDefined(countryResponse?.fdrs) ? (
                <Link
                    href={`https://data.ifrc.org/fdrs/national-society/${countryResponse.fdrs}`}
                    external
                    variant="primary"
                >
                    {strings.goToFDRS}
                </Link>
            ) : undefined}
            footerActions={isDefined(countryResponse?.fdrs)
                && isDefined(countryResponse.society_name) ? (
                    <SourceDisplay>
                        <Link
                            href={`https://data.ifrc.org/fdrs/national-society/${countryResponse.fdrs}`}
                            external
                            variant="underline"
                        >
                            {resolveToString(
                                strings.indicatorSourceFDRSLabel,
                                { nationalSociety: countryResponse.society_name },
                            )}
                        </Link>
                    </SourceDisplay>
                ) : undefined}
        >
            <DataDisplayList
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 3,
                    minColumnSize: 'md',
                }}
                variant="strong-value"
            >
                <DataDisplay
                    label={strings.nationalSocietyFoundedDateLabel}
                    value={founded_date}
                    valueType="date"
                />
                <DataDisplay
                    label={strings.nationalSocietyTrainedInFirstAidLabel}
                    value={fdrs_trained_in_first_aid}
                    valueType="number"
                    info={getYearInfo(
                        fdrs_trained_in_first_aid,
                        fdrs_trained_in_first_aid_data_year,
                    )}
                />
                <DataDisplay
                    label={strings.nationalSocietyIncomeLabel}
                    value={fdrs_income}
                    valueType="number"
                    info={getYearInfo(fdrs_income, fdrs_income_data_year)}
                />
                <DataDisplay
                    label={strings.nationalSocietyVolunteersLabel}
                    value={fdrs_volunteer_total}
                    valueType="number"
                    info={getYearInfo(fdrs_volunteer_total, fdrs_income_data_year)}
                    actions={isDefined(fdrs_volunteer_total)
                        && isDefined(totalVolunteerDisaggregation) && (
                        <Button
                            name={undefined}
                            onClick={setShowVolunteerDisaggregationTrue}
                            variant="icon"
                            ariaLabel={strings.showDisaggregationButtonLabel}
                        >
                            <HumanResourcesIcon />
                        </Button>
                    )}
                />
                <DataDisplay
                    label={strings.nationalSocietyYouthLabel}
                    value={youthValue}
                    valueType="number"
                    info={getYearInfo(youthValue, fdrs_volunteer_data_year)}
                />
                <DataDisplay
                    label={strings.nationalSocietyExpendituresLabel}
                    value={fdrs_expenditures}
                    valueType="number"
                    info={getYearInfo(fdrs_expenditures, fdrs_expenditures_data_year)}
                />
                <DataDisplay
                    label={strings.nationalSocietyBranchesLabel}
                    value={fdrs_branches}
                    valueType="number"
                    info={getYearInfo(fdrs_branches, fdrs_branches_data_year)}
                />
                <DataDisplay
                    label={strings.nationalSocietyStaffLabel}
                    value={fdrs_staff_total}
                    valueType="number"
                    info={getYearInfo(fdrs_staff_total, fdrs_staff_data_year)}
                    actions={isDefined(fdrs_staff_total)
                        && isDefined(totalStaffDisaggregation) && (
                        <Button
                            name={undefined}
                            onClick={setShowStaffDisaggregationTrue}
                            variant="icon"
                            ariaLabel={strings.showDisaggregationButtonLabel}
                        >
                            <HumanResourcesIcon />
                        </Button>
                    )}
                />
            </DataDisplayList>
            {showVolunteerDisaggregation && (
                <Dialog
                    heading={strings.volunteerModalHeading}
                    onClose={setShowVolunteerDisaggregationFalse}
                >
                    {isNotDefined(totalVolunteerDisaggregation) && (
                        <Message
                            description={strings.disaggregationNotAvailableMessage}
                        />
                    )}
                    {isDefined(totalVolunteerDisaggregation) && (
                        <ListView layout="block">
                            <div className={styles.row}>
                                <div />
                                <div className={styles.endAligned}>
                                    <DataDisplay
                                        description={strings.maleLabel}
                                        value={getPercentage(
                                            totalMaleVolunteer,
                                            totalVolunteerDisaggregation,
                                        )}
                                        valueType="number"
                                        formatOptions={percentageFormatOptions}
                                        variant="strong-value"
                                    />
                                </div>
                                <div className={styles.centered}>
                                    <Heading variant="group">
                                        {strings.ageLabel}
                                    </Heading>
                                </div>
                                <DataDisplay
                                    label={strings.femaleLabel}
                                    value={getPercentage(
                                        totalFemaleVolunteer,
                                        totalVolunteerDisaggregation,
                                    )}
                                    valueType="number"
                                    withoutLabelColon
                                    formatOptions={percentageFormatOptions}
                                    variant="strong-value"
                                />
                                <div />
                            </div>
                            {volunteerDisaggregation.reverse().map(
                                (volunteer) => (
                                    <div
                                        key={volunteer.label}
                                        className={styles.row}
                                    >
                                        <NumberDisplay
                                            value={getPercentage(
                                                volunteer.male,
                                                totalVolunteerDisaggregation,
                                            )}
                                            formatOptions={percentageFormatOptions}
                                        />
                                        <div className={styles.mirrored}>
                                            <ProgressBar
                                                value={volunteer.male}
                                                totalValue={maxVolunteerInDisaggregation}
                                            />
                                            <Tooltip
                                                heading={strings.volunteerTooltipMaleLabel}
                                                description={(
                                                    <>
                                                        <DataDisplay
                                                            label={resolveToString(
                                                                strings.tooltipAgeLabel,
                                                                { ageRange: volunteer.label },
                                                            )}
                                                            value={volunteer.male}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                        <DataDisplay
                                                            label={strings.totalLabel}
                                                            value={totalMaleVolunteer}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                    </>
                                                )}
                                            />
                                        </div>
                                        <div className={styles.centered}>
                                            {volunteer.label}
                                        </div>
                                        <div>
                                            <ProgressBar
                                                value={volunteer.female}
                                                totalValue={maxVolunteerInDisaggregation}
                                                color={COLOR_PRIMARY_RED}
                                            />
                                            <Tooltip
                                                heading={strings.volunteerTooltipFemaleLabel}
                                                description={(
                                                    <>
                                                        <DataDisplay
                                                            label={resolveToString(
                                                                strings.tooltipAgeLabel,
                                                                { ageRange: volunteer.label },
                                                            )}
                                                            value={volunteer.female}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                        <DataDisplay
                                                            label={strings.totalLabel}
                                                            value={totalFemaleVolunteer}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                    </>
                                                )}
                                            />
                                        </div>
                                        <NumberDisplay
                                            value={getPercentage(
                                                volunteer.female,
                                                totalVolunteerDisaggregation,
                                            )}
                                            formatOptions={percentageFormatOptions}
                                        />
                                    </div>
                                ),
                            )}
                        </ListView>
                    )}
                </Dialog>
            )}
            {showStaffDisaggregation && (
                <Dialog
                    heading={strings.staffModalHeading}
                    onClose={setShowStaffDisaggregationFalse}
                >
                    {isNotDefined(totalStaffDisaggregation) && (
                        <Message
                            description={strings.disaggregationNotAvailableMessage}
                        />
                    )}
                    {isDefined(totalStaffDisaggregation) && (
                        <ListView layout="block">
                            <div className={styles.row}>
                                <div />
                                <div className={styles.endAligned}>
                                    <DataDisplay
                                        description={strings.maleLabel}
                                        value={getPercentage(
                                            totalMaleStaff,
                                            totalStaffDisaggregation,
                                        )}
                                        valueType="number"
                                        formatOptions={percentageFormatOptions}
                                        variant="strong-value"
                                    />
                                </div>
                                <div className={styles.centered}>
                                    <Heading variant="group">
                                        {strings.ageLabel}
                                    </Heading>
                                </div>
                                <DataDisplay
                                    label={strings.femaleLabel}
                                    value={getPercentage(
                                        totalFemaleStaff,
                                        totalStaffDisaggregation,
                                    )}
                                    valueType="number"
                                    withoutLabelColon
                                    formatOptions={percentageFormatOptions}
                                    variant="strong-value"
                                />
                                <div />
                            </div>
                            {staffDisaggregation.reverse().map(
                                (staff) => (
                                    <div
                                        key={staff.label}
                                        className={styles.row}
                                    >
                                        <NumberDisplay
                                            value={getPercentage(
                                                staff.male ?? 0,
                                                totalStaffDisaggregation,
                                            )}
                                            formatOptions={percentageFormatOptions}
                                        />
                                        <div className={styles.mirrored}>
                                            <ProgressBar
                                                value={staff.male}
                                                totalValue={maxStaffInDisaggregation}
                                            />
                                            <Tooltip
                                                heading={strings.staffTooltipMaleLabel}
                                                description={(
                                                    <>
                                                        <DataDisplay
                                                            label={resolveToString(
                                                                strings.tooltipAgeLabel,
                                                                { ageRange: staff.label },
                                                            )}
                                                            value={staff.male}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                        <DataDisplay
                                                            label={strings.totalLabel}
                                                            value={totalMaleStaff}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                    </>
                                                )}
                                            />
                                        </div>
                                        <div className={styles.centered}>
                                            {staff.label}
                                        </div>
                                        <div>
                                            <ProgressBar
                                                value={staff.female}
                                                totalValue={maxStaffInDisaggregation}
                                                color={COLOR_PRIMARY_RED}
                                            />
                                            <Tooltip
                                                heading={strings.staffTooltipFemaleLabel}
                                                description={(
                                                    <>
                                                        <DataDisplay
                                                            label={resolveToString(
                                                                strings.tooltipAgeLabel,
                                                                { ageRange: staff.label },
                                                            )}
                                                            value={staff.female}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                        <DataDisplay
                                                            label={strings.totalLabel}
                                                            value={totalFemaleStaff}
                                                            valueType="number"
                                                            variant="strong-value"
                                                        />
                                                    </>
                                                )}
                                            />
                                        </div>
                                        <NumberDisplay
                                            value={getPercentage(
                                                staff.female ?? 0,
                                                totalStaffDisaggregation,
                                            )}
                                            formatOptions={percentageFormatOptions}
                                        />
                                    </div>
                                ),
                            )}
                        </ListView>
                    )}
                </Dialog>
            )}
        </Section>
    );
}

export default NationalSocietyIndicators;
