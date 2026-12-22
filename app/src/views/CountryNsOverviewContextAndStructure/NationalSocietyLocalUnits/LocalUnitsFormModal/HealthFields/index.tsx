import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    Checklist,
    ListView,
    NumberInput,
    Section,
    SelectInput,
    TextArea,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    stringNameSelector,
} from '@ifrc-go/ui/utils';
import {
    isNotDefined,
    listToMap,
    randomString,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    getErrorObject,
    getErrorString,
    type ObjectError,
    useFormArray,
} from '@togglecorp/toggle-form';

import { type components } from '#generated/types';
import {
    AMBULANCE_TYPE,
    HOSPITAL_TYPE,
    OTHER_TRAINING_FACILITIES,
    OTHER_TYPE,
    PRIMARY_HEALTH_TYPE,
    RESIDENTIAL_TYPE,
    SPECIALIZED_SERVICES_TYPE,
    TRAINING_FACILITY_TYPE,
} from '#utils/constants';

import { type PartialOtherProfileFields } from './HealthOtherProfileInput/schema';
import HealthOtherProfileInput from './HealthOtherProfileInput';
import { type PartialHealthFields } from './schema';

import i18n from './i18n.json';

type LocalUnitOptions = components<'read'>['schemas']['LocalUnitOptions'];

interface Props {
    value: PartialHealthFields | undefined;
    prevValue?: PartialHealthFields | null;
    setFieldValue: (...entries: EntriesAsList<PartialHealthFields>) => void;
    withDiffView?: boolean;
    readOnly?: boolean;
    error: ObjectError<PartialHealthFields> | undefined;
    localUnitOptions?: LocalUnitOptions;
}

function HealthFields(props: Props) {
    const {
        value,
        prevValue,
        withDiffView,
        readOnly,
        error,
        setFieldValue,
        localUnitOptions,
    } = props;

    const strings = useTranslation(i18n);

    const {
        setValue: setOtherProfileFieldValue,
        removeValue: removeOtherProfile,
    } = useFormArray<'other_profiles', PartialOtherProfileFields>(
        'other_profiles',
        setFieldValue,
    );

    const handleOtherProfilesAddButtonClick = useCallback(
        () => {
            const newOtherProfiles: PartialOtherProfileFields = {
                client_id: randomString(),
            };

            setFieldValue(
                (oldValue: PartialOtherProfileFields[] | undefined) => (
                    [...(oldValue ?? []), newOtherProfiles]
                ),
                'other_profiles' as const,
            );
        },
        [setFieldValue],
    );

    const hasSomeOtherTrainingFacility = useMemo(() => {
        if (isNotDefined(value?.professional_training_facilities)) {
            return false;
        }
        return value?.professional_training_facilities?.some(
            (facility) => facility === OTHER_TRAINING_FACILITIES,
        );
    }, [value?.professional_training_facilities]);

    const prevOtherProfilesMapping = useMemo(() => (
        listToMap(
            prevValue?.other_profiles,
            ({ client_id }) => client_id,
        )
    ), [prevValue?.other_profiles]);

    return (
        <ListView
            layout="block"
            spacing="2xl"
        >
            <Section heading={strings.specialitiesAndCapacityTitle}>
                <ListView layout="block">
                    <ListView layout="grid">
                        <Section surface="contrast">
                            <SelectInput
                                label={strings.healthFacilityType}
                                required
                                name="health_facility_type"
                                options={localUnitOptions?.health_facility_type}
                                value={value?.health_facility_type}
                                onChange={setFieldValue}
                                keySelector={numericIdSelector}
                                labelSelector={stringNameSelector}
                                readOnly={readOnly}
                                error={error?.health_facility_type}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.health_facility_type}
                            />
                            {value?.health_facility_type === OTHER_TYPE && (
                                <TextInput
                                    required
                                    label={strings.otherFacilityType}
                                    name="other_facility_type"
                                    value={value?.other_facility_type}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.other_facility_type}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.other_facility_type}
                                />
                            )}
                            {value?.health_facility_type === PRIMARY_HEALTH_TYPE && (
                                <SelectInput
                                    required
                                    label={strings.primaryHealthCareCenter}
                                    name="primary_health_care_center"
                                    options={localUnitOptions?.primary_health_care_center}
                                    value={value?.primary_health_care_center}
                                    onChange={setFieldValue}
                                    keySelector={numericIdSelector}
                                    labelSelector={stringNameSelector}
                                    readOnly={readOnly}
                                    error={error?.primary_health_care_center}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.primary_health_care_center}
                                />
                            )}
                            {value?.health_facility_type === SPECIALIZED_SERVICES_TYPE && (
                                <TextInput
                                    required
                                    label={strings.specialities}
                                    name="speciality"
                                    value={value?.speciality}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.speciality}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.speciality}
                                />
                            )}
                            {value?.health_facility_type === HOSPITAL_TYPE && (
                                <SelectInput
                                    label={strings.hospitalType}
                                    name="hospital_type"
                                    options={localUnitOptions?.hospital_type}
                                    value={value?.hospital_type}
                                    onChange={setFieldValue}
                                    keySelector={numericIdSelector}
                                    labelSelector={stringNameSelector}
                                    readOnly={readOnly}
                                    error={error?.hospital_type}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.hospital_type}
                                />
                            )}
                            {value?.health_facility_type === AMBULANCE_TYPE && (
                                <>
                                    <NumberInput
                                        label={strings.ambulanceTypeA}
                                        name="ambulance_type_a"
                                        value={value?.ambulance_type_a}
                                        onChange={setFieldValue}
                                        readOnly={readOnly}
                                        error={getErrorString(error?.ambulance_type_a)}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.ambulance_type_a}
                                    />
                                    <NumberInput
                                        label={strings.ambulanceTypeB}
                                        name="ambulance_type_b"
                                        value={value?.ambulance_type_b}
                                        onChange={setFieldValue}
                                        readOnly={readOnly}
                                        error={getErrorString(error?.ambulance_type_b)}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.ambulance_type_b}
                                    />
                                    <NumberInput
                                        label={strings.ambulanceTypeC}
                                        name="ambulance_type_c"
                                        value={value?.ambulance_type_c}
                                        onChange={setFieldValue}
                                        readOnly={readOnly}
                                        error={getErrorString(error?.ambulance_type_c)}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.ambulance_type_c}
                                    />
                                </>
                            )}
                            {value?.health_facility_type === TRAINING_FACILITY_TYPE && (
                                <>
                                    <Checklist
                                        label={strings.professionalTrainingFacilities}
                                        name="professional_training_facilities"
                                        options={localUnitOptions?.professional_training_facilities}
                                        value={value?.professional_training_facilities}
                                        onChange={setFieldValue}
                                        keySelector={numericIdSelector}
                                        labelSelector={stringNameSelector}
                                        readOnly={readOnly}
                                        error={getErrorString(
                                            error?.professional_training_facilities,
                                        )}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.professional_training_facilities}
                                    />
                                    {hasSomeOtherTrainingFacility && (
                                        <TextInput
                                            required
                                            name="other_training_facilities"
                                            label={strings.otherTrainingFacilities}
                                            value={value?.other_training_facilities}
                                            onChange={setFieldValue}
                                            readOnly={readOnly}
                                            error={error?.other_training_facilities}
                                            withDiffView={withDiffView}
                                            prevValue={prevValue?.other_training_facilities}
                                        />
                                    )}
                                </>
                            )}
                            {value?.health_facility_type === HOSPITAL_TYPE && (
                                <BooleanInput
                                    required
                                    label={strings.teachingHospital}
                                    name="is_teaching_hospital"
                                    value={value?.is_teaching_hospital}
                                    onChange={setFieldValue}
                                    readOnly={readOnly}
                                    error={error?.is_teaching_hospital}
                                    withDiffView={withDiffView}
                                    prevValue={prevValue?.is_teaching_hospital}
                                />
                            )}
                            {(value?.health_facility_type === HOSPITAL_TYPE
                                || value?.health_facility_type === PRIMARY_HEALTH_TYPE
                                || value?.health_facility_type === SPECIALIZED_SERVICES_TYPE
                                || value?.health_facility_type === RESIDENTIAL_TYPE
                                || value?.health_facility_type === OTHER_TYPE
                            ) && (
                                <>
                                    <BooleanInput
                                        required
                                        label={strings.inPatientCapacity}
                                        name="is_in_patient_capacity"
                                        value={value?.is_in_patient_capacity}
                                        onChange={setFieldValue}
                                        readOnly={readOnly}
                                        error={error?.is_in_patient_capacity}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.is_in_patient_capacity}
                                    />
                                    {value?.is_in_patient_capacity && (
                                        <NumberInput
                                            required
                                            label={strings.maximumCapacity}
                                            name="maximum_capacity"
                                            value={value?.maximum_capacity}
                                            onChange={setFieldValue}
                                            readOnly={readOnly}
                                            error={getErrorString(error?.maximum_capacity)}
                                            withDiffView={withDiffView}
                                            prevValue={prevValue?.maximum_capacity}
                                        />
                                    )}
                                    <BooleanInput
                                        required
                                        label={strings.isolationRoomsWards}
                                        name="is_isolation_rooms_wards"
                                        value={value?.is_isolation_rooms_wards}
                                        onChange={setFieldValue}
                                        readOnly={readOnly}
                                        error={error?.is_isolation_rooms_wards}
                                        withDiffView={withDiffView}
                                        prevValue={prevValue?.is_isolation_rooms_wards}
                                    />
                                    {value?.is_isolation_rooms_wards && (
                                        <NumberInput
                                            required
                                            label={strings.numberOfIsolationRooms}
                                            name="number_of_isolation_rooms"
                                            value={value?.number_of_isolation_rooms}
                                            onChange={setFieldValue}
                                            readOnly={readOnly}
                                            error={getErrorString(
                                                error?.number_of_isolation_rooms,
                                            )}
                                            withDiffView={withDiffView}
                                            prevValue={prevValue?.number_of_isolation_rooms}
                                        />
                                    )}
                                </>
                            )}
                        </Section>
                        <ListView layout="block">
                            <SelectInput
                                multiple
                                required
                                label={strings.generalMedicalServices}
                                name="general_medical_services"
                                options={localUnitOptions?.general_medical_services}
                                value={value?.general_medical_services}
                                onChange={setFieldValue}
                                keySelector={numericIdSelector}
                                labelSelector={stringNameSelector}
                                readOnly={readOnly}
                                error={getErrorString(error?.general_medical_services)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.general_medical_services}
                            />
                            <SelectInput
                                multiple
                                label={strings.specializedMedicalService}
                                required
                                name="specialized_medical_beyond_primary_level"
                                options={localUnitOptions?.specialized_medical_beyond_primary_level}
                                value={value?.specialized_medical_beyond_primary_level}
                                onChange={setFieldValue}
                                keySelector={numericIdSelector}
                                labelSelector={stringNameSelector}
                                readOnly={readOnly}
                                error={getErrorString(
                                    error?.specialized_medical_beyond_primary_level,
                                )}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.specialized_medical_beyond_primary_level}
                            />
                            <SelectInput
                                multiple
                                label={strings.bloodServices}
                                required
                                name="blood_services"
                                options={localUnitOptions?.blood_services}
                                value={value?.blood_services}
                                onChange={setFieldValue}
                                keySelector={numericIdSelector}
                                labelSelector={stringNameSelector}
                                readOnly={readOnly}
                                error={getErrorString(error?.blood_services)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.blood_services}
                            />
                            <TextInput
                                label={strings.otherServices}
                                name="other_services"
                                value={value?.other_services}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={error?.other_services}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.other_services}
                            />
                        </ListView>
                    </ListView>
                    <Section
                        heading={strings.qualifiersTitle}
                        surface="contrast"
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 4 }}
                    >
                        <BooleanInput
                            withDeselect
                            label={strings.warehousing}
                            name="is_warehousing"
                            value={value?.is_warehousing}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={getErrorString(error?.is_warehousing)}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.is_warehousing}
                        />
                        <BooleanInput
                            withDeselect
                            label={strings.coldChain}
                            name="is_cold_chain"
                            value={value?.is_cold_chain}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={getErrorString(error?.is_cold_chain)}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.is_cold_chain}
                        />
                        <BooleanInput
                            withDeselect
                            label={strings.otherMedicalHeal}
                            name="other_medical_heal"
                            value={value?.other_medical_heal}
                            onChange={setFieldValue}
                            readOnly={readOnly}
                            error={getErrorString(error?.other_medical_heal)}
                            withDiffView={withDiffView}
                            prevValue={prevValue?.other_medical_heal}
                        />
                    </Section>
                </ListView>
            </Section>
            <Section heading={strings.humanResourcesTitle}>
                <ListView layout="block">
                    <Section
                        surface="contrast"
                        layout="grid"
                    >
                        <ListView layout="block">
                            <NumberInput
                                label={strings.totalNumberOfHumanResources}
                                name="total_number_of_human_resource"
                                value={value?.total_number_of_human_resource}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.total_number_of_human_resource)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.total_number_of_human_resource}
                            />
                            <NumberInput
                                label={strings.generalPractitioner}
                                name="general_practitioner"
                                value={value?.general_practitioner}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.general_practitioner)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.general_practitioner}
                            />
                            <NumberInput
                                label={strings.specialist}
                                name="specialist"
                                value={value?.specialist}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.specialist)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.specialist}
                            />
                            <NumberInput
                                label={strings.residentsDoctor}
                                name="residents_doctor"
                                value={value?.residents_doctor}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.residents_doctor)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.residents_doctor}
                            />
                            <NumberInput
                                label={strings.nurse}
                                name="nurse"
                                value={value?.nurse}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.nurse)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.nurse}
                            />
                        </ListView>
                        <ListView layout="block">
                            <NumberInput
                                label={strings.dentist}
                                name="dentist"
                                value={value?.dentist}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.dentist)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.dentist}
                            />
                            <NumberInput
                                label={strings.nursingAid}
                                name="nursing_aid"
                                value={value?.nursing_aid}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.nursing_aid)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.nursing_aid}
                            />
                            <NumberInput
                                label={strings.midwife}
                                name="midwife"
                                value={value?.midwife}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.midwife)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.midwife}
                            />
                            <NumberInput
                                label={strings.pharmacists}
                                name="pharmacists"
                                value={value?.pharmacists}
                                onChange={setFieldValue}
                                readOnly={readOnly}
                                error={getErrorString(error?.pharmacists)}
                                withDiffView={withDiffView}
                                prevValue={prevValue?.pharmacists}
                            />
                        </ListView>
                    </Section>
                    <Section heading={strings.otherProfilesHeading}>
                        <ListView
                            layout="block"
                            spacing="sm"
                        >
                            {value?.other_profiles?.map((profile, i) => (
                                <HealthOtherProfileInput
                                    key={profile.client_id}
                                    index={i}
                                    value={profile}
                                    onChange={setOtherProfileFieldValue}
                                    onRemove={removeOtherProfile}
                                    error={getErrorObject(error?.other_profiles)}
                                    readOnly={readOnly}
                                    withDiffView={withDiffView}
                                    prevValue={prevOtherProfilesMapping?.[profile.client_id]}
                                />
                            ))}
                            {!readOnly && (
                                <Button
                                    name={undefined}
                                    disabled={readOnly}
                                    onClick={handleOtherProfilesAddButtonClick}
                                >
                                    {strings.addOtherProfilesButtonLabel}
                                </Button>
                            )}
                        </ListView>
                    </Section>
                </ListView>
            </Section>
            <TextArea
                label={strings.commentsNS}
                name="feedback"
                value={value?.feedback}
                onChange={setFieldValue}
                readOnly={readOnly}
                error={error?.feedback}
                withDiffView={withDiffView}
                prevValue={prevValue?.feedback}
            />
        </ListView>
    );
}

export default HealthFields;
