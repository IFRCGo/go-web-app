import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    ListView,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import {
    injectClientId,
    numericIdSelector,
    stringNameSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import useCountry from '#hooks/domain/useCountry';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import hasDifferences, { getFormFields } from '#utils/localUnits';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import {
    injectClientIdToResponse,
    isChanged,
} from '../common';
import {
    type PartialLocalUnits,
    TYPE_HEALTH_CARE,
} from '../LocalUnitsFormModal/schema';
import OtherProfilesDiffOutput from './OtherProfilesDiffOutput';

import i18n from './i18n.json';

type VisibilityOptions = NonNullable<GoApiResponse<'/api/v2/global-enums/'>['api_visibility_choices']>[number]
type LocalUnitResponse = NonNullable<GoApiResponse<'/api/v2/local-units/{id}/'>>;

const coordinateFormatOptions = { maximumFractionDigits: 10 };

const visibilityKeySelector = (option: VisibilityOptions) => option.key;

function getOptionLabel<KEY, OPTION>(
    options: OPTION[] | undefined,
    value: KEY | null | undefined,
    keySelector: (option: OPTION) => KEY,
    labelSelector: (option: OPTION) => string,
) {
    const selectedOption = options?.find((option) => keySelector(option) === value);
    return isDefined(selectedOption) ? labelSelector(selectedOption) : undefined;
}

function getOptionLabels<KEY, OPTION>(
    options: OPTION[] | undefined,
    values: KEY[] | null | undefined,
    keySelector: (option: OPTION) => KEY,
    labelSelector: (option: OPTION) => string,
) {
    return options?.filter(
        (option) => values?.includes(keySelector(option)),
    ).map(labelSelector).join(', ');
}

interface Props {
    localUnitId?: number;
    locallyChangedValue?: PartialLocalUnits;
}

function LocalUnitView(props: Props) {
    const {
        localUnitId,
        locallyChangedValue,
    } = props;

    const strings = useTranslation(i18n);
    const { api_visibility_choices: visibilityOptions } = useGlobalEnums();
    const countries = useCountry();
    const {
        response: localUnitsOptions,
    } = useRequest({
        url: '/api/v2/local-units-options/',
    });

    const {
        response: localUnitResponse,
        pending: localUnitResponsePending,
        error: localUnitResponseError,
    } = useRequest({
        skip: isNotDefined(localUnitId),
        url: '/api/v2/local-units/{id}/',
        pathVariables: isDefined(localUnitId) ? { id: localUnitId } : undefined,
    });

    const {
        response: localUnitPreviousResponse,
        pending: localUnitPreviousResponsePending,
    } = useRequest({
        skip: isDefined(locallyChangedValue) || isNotDefined(localUnitId),
        url: '/api/v2/local-units/{id}/latest-change-request/',
        pathVariables: isDefined(localUnitId) ? { id: localUnitId } : undefined,
    });

    const previousValue = injectClientIdToResponse(
        // eslint-disable-next-line max-len
        localUnitPreviousResponse?.previous_data_details as unknown as (LocalUnitResponse | undefined),
    );

    const newValue = isDefined(locallyChangedValue)
        ? locallyChangedValue
        : injectClientIdToResponse(localUnitResponse);

    const oldValue = isDefined(locallyChangedValue)
        ? injectClientIdToResponse(localUnitResponse)
        : previousValue;

    const getPreviousProfileValue = useCallback((profileClientId: string) => (
        oldValue?.health?.other_profiles?.find(
            (previousProfile) => injectClientId(previousProfile)?.client_id === profileClientId,
        )
    ), [oldValue]);

    const removedOtherProfiles = useMemo(() => (
        oldValue?.health?.other_profiles?.filter(({ client_id: oldClientId }) => (
            newValue?.health?.other_profiles?.findIndex(
                ({ client_id: newClientId }) => oldClientId === newClientId,
            ) === -1
        ))
    ), [oldValue, newValue]);

    const changedOtherProfiles = useMemo(() => {
        const potentiallyChanged = newValue?.health?.other_profiles?.filter(
            (newOne) => {
                const oldOne = oldValue?.health?.other_profiles?.find(
                    ({ client_id: oldClientId }) => newOne.client_id === oldClientId,
                );

                return hasDifferences(newOne, oldOne);
            },
        );

        return potentiallyChanged;
    }, [oldValue, newValue]);

    const hasDifference = useMemo(() => {
        if (isNotDefined(newValue) && isNotDefined(oldValue)) {
            return false;
        }

        const newFormFields = getFormFields(newValue);
        const oldFormFields = getFormFields(oldValue);

        return hasDifferences(newFormFields, oldFormFields);
    }, [newValue, oldValue]);

    const isHealthCare = newValue?.type === TYPE_HEALTH_CARE;

    return (
        <Section
            pending={localUnitResponsePending || localUnitPreviousResponsePending}
            errored={!!localUnitResponseError}
            empty={!hasDifference}
            messages={{ empty: strings.localUnitViewNoChanges }}
            footer={isDefined(newValue?.update_reason_overview)
                && isNotDefined(locallyChangedValue) ? (
                    <DataDisplay
                        label={strings.localUnitViewUpdateReason}
                        value={newValue?.update_reason_overview}
                        valueType="text"
                        layout="block"
                    />
                ) : undefined}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
                spacing="2xs"
            >
                {isChanged(newValue?.type, oldValue?.type) && (
                    <DataDisplay
                        label={strings.localUnitViewType}
                        value={getOptionLabel(
                            localUnitsOptions?.type,
                            newValue?.type,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.visibility, oldValue?.visibility) && (
                    <DataDisplay
                        label={strings.localUnitViewVisibility}
                        value={getOptionLabel(
                            visibilityOptions,
                            newValue?.visibility,
                            visibilityKeySelector,
                            stringValueSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.location_json?.lat, oldValue?.location_json?.lat) && (
                    <DataDisplay
                        label={strings.localUnitViewLatitude}
                        value={newValue?.location_json?.lat}
                        valueType="number"
                        formatOptions={coordinateFormatOptions}
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.location_json?.lng, oldValue?.location_json?.lng) && (
                    <DataDisplay
                        label={strings.localUnitViewLongitude}
                        value={newValue?.location_json?.lng}
                        valueType="number"
                        formatOptions={coordinateFormatOptions}
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.date_of_data, oldValue?.date_of_data) && (
                    <DataDisplay
                        label={strings.localUnitViewDateOfUpdate}
                        value={newValue?.date_of_data}
                        valueType="date"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.subtype, oldValue?.subtype) && (
                    <DataDisplay
                        label={strings.localUnitViewSubtype}
                        value={newValue?.subtype}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.english_branch_name, oldValue?.english_branch_name) && (
                    <DataDisplay
                        label={strings.localUnitViewLocalUnitNameEn}
                        value={newValue?.english_branch_name}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.local_branch_name, oldValue?.local_branch_name) && (
                    <DataDisplay
                        label={strings.localUnitViewLocalUnitNameLocal}
                        value={newValue?.local_branch_name}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(newValue?.level, oldValue?.level) && (
                    <DataDisplay
                        label={strings.localUnitViewCoverage}
                        value={getOptionLabel(
                            localUnitsOptions?.level,
                            newValue?.level,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(
                    newValue?.focal_person_en,
                    oldValue?.focal_person_en,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewFocalPersonEn}
                        value={newValue?.focal_person_en}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(
                    newValue?.focal_person_loc,
                    oldValue?.focal_person_loc,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewFocalPersonLocal}
                        value={newValue?.focal_person_loc}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(newValue?.source_en, oldValue?.source_en) && (
                    <DataDisplay
                        label={strings.localUnitViewSourceEn}
                        value={newValue?.source_en}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(newValue?.source_loc, oldValue?.source_loc) && (
                    <DataDisplay
                        label={strings.localUnitViewSourceLocal}
                        value={newValue?.source_loc}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.affiliation,
                    oldValue?.health?.affiliation,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewAffiliation}
                        value={getOptionLabel(
                            localUnitsOptions?.affiliation,
                            newValue?.health?.affiliation,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.other_affiliation,
                    oldValue?.health?.other_affiliation,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewOtherAffiliation}
                        value={newValue?.health?.other_affiliation}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.functionality,
                    oldValue?.health?.functionality,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewFunctionality}
                        value={getOptionLabel(
                            localUnitsOptions?.functionality,
                            newValue?.health?.functionality,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.hospital_type,
                    oldValue?.health?.hospital_type,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewHospitalType}
                        value={getOptionLabel(
                            localUnitsOptions?.hospital_type,
                            newValue?.health?.hospital_type,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.is_teaching_hospital,
                    oldValue?.health?.is_teaching_hospital,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewTeachingHospital}
                        value={newValue?.health?.is_teaching_hospital}
                        valueType="boolean"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.is_teaching_hospital,
                    oldValue?.health?.is_teaching_hospital,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewInPatientCapacity}
                        value={newValue?.health?.is_in_patient_capacity}
                        valueType="boolean"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.is_teaching_hospital,
                    oldValue?.health?.is_teaching_hospital,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewIsolationRoomsWards}
                        value={newValue?.health?.is_isolation_rooms_wards}
                        valueType="boolean"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(newValue?.country, oldValue?.country) && (
                    <DataDisplay
                        label={strings.localUnitViewCountry}
                        value={getOptionLabel(
                            countries,
                            newValue?.country,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.address_en, oldValue?.address_en) && (
                    <DataDisplay
                        label={strings.localUnitViewAddressEn}
                        value={newValue?.address_en}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.address_loc, oldValue?.address_loc) && (
                    <DataDisplay
                        label={strings.localUnitViewAddressLocal}
                        value={newValue?.address_loc}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.city_en, oldValue?.city_en) && (
                    <DataDisplay
                        label={strings.localUnitViewLocalityEn}
                        value={newValue?.city_en}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.city_loc, oldValue?.city_loc) && (
                    <DataDisplay
                        label={strings.localUnitViewLocalityLocal}
                        value={newValue?.city_loc}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isChanged(newValue?.postcode, oldValue?.postcode) && (
                    <DataDisplay
                        label={strings.localUnitViewPostCode}
                        value={newValue?.postcode}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(newValue?.phone, oldValue?.phone) && (
                    <DataDisplay
                        label={strings.localUnitViewPhone}
                        value={newValue?.phone}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(newValue?.email, oldValue?.email) && (
                    <DataDisplay
                        label={strings.localUnitViewEmail}
                        value={newValue?.email}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {!isHealthCare && isChanged(newValue?.link, oldValue?.link) && (
                    <DataDisplay
                        label={strings.localUnitViewWebsite}
                        value={newValue?.link}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.health_facility_type,
                    oldValue?.health?.health_facility_type,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewHealthFacilityType}
                        value={getOptionLabel(
                            localUnitsOptions?.health_facility_type,
                            newValue?.health?.health_facility_type,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.other_facility_type,
                    oldValue?.health?.other_facility_type,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewOtherFacilityType}
                        value={newValue?.health?.other_facility_type}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.primary_health_care_center,
                    oldValue?.health?.primary_health_care_center,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewPrimaryHealthCareCenter}
                        value={getOptionLabel(
                            localUnitsOptions?.primary_health_care_center,
                            newValue?.health?.primary_health_care_center,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.speciality,
                    oldValue?.health?.speciality,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewSpecialties}
                        value={newValue?.health?.speciality}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.general_medical_services,
                    oldValue?.health?.general_medical_services,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewGeneralMedicalServices}
                        value={getOptionLabels(
                            localUnitsOptions?.general_medical_services,
                            newValue?.health?.general_medical_services,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.specialized_medical_beyond_primary_level,
                    oldValue?.health?.specialized_medical_beyond_primary_level,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewSpecializedMedicalService}
                        value={getOptionLabels(
                            localUnitsOptions?.specialized_medical_beyond_primary_level,
                            newValue?.health?.specialized_medical_beyond_primary_level,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.other_services,
                    oldValue?.health?.other_services,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewOtherServices}
                        value={newValue?.health?.other_services}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.blood_services,
                    oldValue?.health?.blood_services,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewBloodServices}
                        value={getOptionLabels(
                            localUnitsOptions?.blood_services,
                            newValue?.health?.blood_services,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.professional_training_facilities,
                    oldValue?.health?.professional_training_facilities,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewProfessionalTrainingFacilities}
                        value={getOptionLabels(
                            localUnitsOptions?.professional_training_facilities,
                            newValue?.health?.professional_training_facilities,
                            numericIdSelector,
                            stringNameSelector,
                        )}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.number_of_isolation_rooms,
                    oldValue?.health?.number_of_isolation_rooms,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewNumberOfIsolationRooms}
                        value={newValue?.health?.number_of_isolation_rooms}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.maximum_capacity,
                    oldValue?.health?.maximum_capacity,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewMaximumCapacity}
                        value={newValue?.health?.maximum_capacity}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.is_warehousing,
                    oldValue?.health?.is_warehousing,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewWarehousing}
                        value={newValue?.health?.is_warehousing}
                        valueType="boolean"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.is_cold_chain,
                    oldValue?.health?.is_cold_chain,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewColdChain}
                        value={newValue?.health?.is_cold_chain}
                        valueType="boolean"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.ambulance_type_a,
                    oldValue?.health?.ambulance_type_a,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewAmbulanceTypeA}
                        value={newValue?.health?.ambulance_type_a}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.ambulance_type_b,
                    oldValue?.health?.ambulance_type_b,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewAmbulanceTypeB}
                        value={newValue?.health?.ambulance_type_b}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.ambulance_type_c,
                    oldValue?.health?.ambulance_type_c,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewAmbulanceTypeC}
                        value={newValue?.health?.ambulance_type_c}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.total_number_of_human_resource,
                    oldValue?.health?.total_number_of_human_resource,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewTotalNumberOfHumanResources}
                        value={newValue?.health?.total_number_of_human_resource}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.general_practitioner,
                    oldValue?.health?.general_practitioner,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewGeneralPractitioner}
                        value={newValue?.health?.general_practitioner}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.specialist,
                    oldValue?.health?.specialist,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewSpecialist}
                        value={newValue?.health?.specialist}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.residents_doctor,
                    oldValue?.health?.residents_doctor,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewResidentsDoctor}
                        value={newValue?.health?.residents_doctor}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(newValue?.health?.nurse, oldValue?.health?.nurse) && (
                    <DataDisplay
                        label={strings.localUnitViewNurse}
                        value={newValue?.health?.nurse}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.dentist,
                    oldValue?.health?.dentist,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewDentist}
                        value={newValue?.health?.dentist}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.nursing_aid,
                    oldValue?.health?.nursing_aid,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewNursingAid}
                        value={newValue?.health?.nursing_aid}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.midwife,
                    oldValue?.health?.midwife,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewMidwife}
                        value={newValue?.health?.midwife}
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.pharmacists,
                    oldValue?.health?.pharmacists,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewPharmacists}
                        value={newValue?.health?.pharmacists}
                        surface="contrast"
                    />
                )}
                {isHealthCare
                    && isDefined(changedOtherProfiles)
                    && changedOtherProfiles.length > 0 && (
                    <>
                        <Text>
                            {strings.localUnitViewOtherProfiles}
                        </Text>
                        {newValue?.health?.other_profiles?.map((profile) => (
                            <OtherProfilesDiffOutput
                                key={profile.client_id}
                                newValue={profile}
                                oldValue={getPreviousProfileValue(profile.client_id)}
                            />
                        ))}
                    </>
                )}
                {isHealthCare
                    && isDefined(removedOtherProfiles)
                    && removedOtherProfiles.length > 0 && (
                    <>
                        <Text>
                            {strings.localUnitViewRemovedOtherProfiles}
                        </Text>
                        {removedOtherProfiles.map((profile) => (
                            <OtherProfilesDiffOutput
                                key={profile.client_id}
                                newValue={profile}
                                oldValue={undefined}
                            />
                        ))}
                    </>
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.other_medical_heal,
                    oldValue?.health?.other_medical_heal,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewOtherMedicalHeal}
                        value={newValue?.health?.other_medical_heal}
                        valueType="boolean"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.feedback,
                    oldValue?.health?.feedback,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewCommentsNS}
                        value={newValue?.health?.feedback}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.focal_point_position,
                    oldValue?.health?.focal_point_position,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewFocalPointPosition}
                        value={newValue?.health?.focal_point_position}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.focal_point_email,
                    oldValue?.health?.focal_point_email,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewFocalPointEmail}
                        value={newValue?.health?.focal_point_email}
                        valueType="text"
                        surface="contrast"
                    />
                )}
                {isHealthCare && isChanged(
                    newValue?.health?.focal_point_phone_number,
                    oldValue?.health?.focal_point_phone_number,
                ) && (
                    <DataDisplay
                        label={strings.localUnitViewFocalPointPhoneNumber}
                        value={newValue?.health?.focal_point_phone_number}
                        valueType="text"
                        surface="contrast"
                    />
                )}
            </ListView>
        </Section>
    );
}

export default LocalUnitView;
