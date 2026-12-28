import {
    useCallback,
    useState,
} from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    DownloadTwoLineIcon,
    EpoaIcon,
    MoreTwoFillIcon,
    SettingsIcon,
    UploadLineIcon,
} from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    FilterBar,
    Menu,
    Section,
    Tab,
    TabList,
    TabPanel,
    Tabs,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import MenuItem from '#components/next/MenuItem';
import useAuth from '#hooks/domain/useAuth';
import usePermissions from '#hooks/domain/usePermissions';
import useFilterState from '#hooks/useFilterState';
import { type CountryOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import ConfigureLocalUnitsModal from './ConfigureLocalUnitsModal';
import Filters, { type FilterValue } from './Filters';
import LocalUnitImportHistoryModal from './LocalUnitImportHistoryModal';
import LocalUnitImportModal from './LocalUnitImportModal';
import LocalUnitsExportModal from './LocalUnitsExportModal';
import LocalUnitsFormModal from './LocalUnitsFormModal';
import LocalUnitsMap from './LocalUnitsMap';
import LocalUnitsTable from './LocalUnitsTable';

import i18n from './i18n.json';

function NationalSocietyLocalUnits() {
    const [activeTab, setActiveTab] = useState<'map' | 'table'>('map');
    const { isAuthenticated } = useAuth();
    const { countryResponse } = useOutletContext<CountryOutletContext>();
    const {
        isSuperUser,
        isGuestUser,
        isLocalUnitGlobalValidator,
        isLocalUnitRegionValidator,
        isLocalUnitCountryValidator,
    } = usePermissions();

    // NOTE: key is used to refresh the page when local unit data is updated
    const [localUnitUpdateKey, setLocalUnitUpdateKey] = useState(0);

    const [showAddLocalUnitModal, {
        setTrue: setShowAddLocalUnitModalTrue,
        setFalse: setShowAdLocalUnitModalFalse,
    }] = useBooleanState(false);

    const [showExportLocalUnitsModal, {
        setTrue: setShowExportLocalUnitsModalTrue,
        setFalse: setShowExportLocalUnitsModalFalse,
    }] = useBooleanState(false);

    const [showBulkUploadModal, {
        setTrue: setShowBulkUploadModalTrue,
        setFalse: setShowBulkUploadModalFalse,
    }] = useBooleanState(false);

    const [showManageLocalUnitModal, {
        setTrue: setShowManageLocalUnitModalTrue,
        setFalse: setShowManageLocalUnitModalFalse,
    }] = useBooleanState(false);

    const [showUploadHistoryModal, {
        setTrue: setShowUploadHistoryModalTrue,
        setFalse: setShowUploadHistoryModalFalse,
    }] = useBooleanState(false);

    const {
        filter,
        rawFilter,
        setFilterField,
        filtered,
        resetFilter,
    } = useFilterState<FilterValue>({
        filter: {},
        pageSize: 9999,
    });

    const { response: localUnitsOptions } = useRequest({
        url: '/api/v2/local-units-options/',
    });

    const handleLocalUnitsUpdate = useCallback(() => {
        setLocalUnitUpdateKey(new Date().getTime());
    }, []);

    const handleLocalUnitFormModalClose = useCallback(
        () => {
            setShowAdLocalUnitModalFalse();
            setLocalUnitUpdateKey(new Date().getTime());
        },
        [setShowAdLocalUnitModalFalse],
    );

    const handleTabChanges = useCallback(
        (name: 'map' | 'table') => {
            handleLocalUnitsUpdate();
            setActiveTab(name);
        },
        [handleLocalUnitsUpdate],
    );

    const strings = useTranslation(i18n);

    const isValidator = isSuperUser
        || isLocalUnitGlobalValidator()
        || isLocalUnitCountryValidator(countryResponse?.id)
        || isLocalUnitRegionValidator(countryResponse?.region ?? undefined);

    const canSeeMoreOptions = isSuperUser || isValidator;

    const handleSearchTextChange = useCallback(
        (value: string | undefined) => setFilterField(value, 'search'),
        [setFilterField],
    );

    return (
        <Tabs
            onChange={handleTabChanges}
            value={activeTab}
            variant="view"
        >
            <Section
                heading={strings.localUnitsTitle}
                actions={isAuthenticated ? (
                    <>
                        <Button
                            name={undefined}
                            onClick={setShowAddLocalUnitModalTrue}
                        >
                            {strings.addLocalUnitLabel}
                        </Button>
                        {canSeeMoreOptions && (
                            <Menu
                                icon={<MoreTwoFillIcon />}
                                ariaLabel={strings.localUnitsMoreOptionsLabel}
                            >
                                {isSuperUser && (
                                    <MenuItem
                                        name={undefined}
                                        onClick={setShowManageLocalUnitModalTrue}
                                        before={<SettingsIcon />}
                                    >
                                        {strings.configureDropdownLabel}
                                    </MenuItem>
                                )}
                                {isValidator && (
                                    <>
                                        <MenuItem
                                            name={undefined}
                                            onClick={setShowExportLocalUnitsModalTrue}
                                            before={<DownloadTwoLineIcon />}
                                        >
                                            {strings.exportButtonLabel}
                                        </MenuItem>
                                        <MenuItem
                                            name={undefined}
                                            onClick={setShowBulkUploadModalTrue}
                                            before={<UploadLineIcon />}
                                        >
                                            {strings.importDropdownLabel}
                                        </MenuItem>
                                        <MenuItem
                                            name={undefined}
                                            onClick={setShowUploadHistoryModalTrue}
                                            before={<EpoaIcon />}
                                        >
                                            {strings.viewPreviousImportsDropdownLabel}
                                        </MenuItem>
                                    </>
                                )}
                            </Menu>
                        )}
                    </>
                ) : undefined}
                filterBar={(
                    <FilterBar
                        searchText={rawFilter.search}
                        onSearchTextChange={handleSearchTextChange}
                        viewSwitch={isAuthenticated && !isGuestUser && (
                            <TabList>
                                <Tab name="map">{strings.localUnitsMapView}</Tab>
                                <Tab name="table">{strings.localUnitsListView}</Tab>
                            </TabList>
                        )}
                    >
                        <Filters
                            value={rawFilter}
                            setFieldValue={setFilterField}
                            options={localUnitsOptions}
                        />
                    </FilterBar>
                )}
                filtered={filtered}
                onFiltersClear={resetFilter}
            >
                <TabPanel name="map">
                    <LocalUnitsMap
                        key={localUnitUpdateKey}
                        filter={filter}
                        localUnitsOptions={localUnitsOptions}
                    />
                </TabPanel>
                <TabPanel name="table">
                    <LocalUnitsTable
                        key={localUnitUpdateKey}
                        filter={filter}
                        filtered={filtered}
                    />
                </TabPanel>
                {showAddLocalUnitModal && (
                    <LocalUnitsFormModal
                        onClose={handleLocalUnitFormModalClose}
                    />
                )}
                {showBulkUploadModal && (
                    <LocalUnitImportModal
                        onClose={setShowBulkUploadModalFalse}
                    />
                )}
                {showUploadHistoryModal && isDefined(countryResponse?.name) && (
                    <LocalUnitImportHistoryModal
                        onClose={setShowUploadHistoryModalFalse}
                        country={countryResponse.name}
                        countryId={countryResponse.id}
                    />
                )}
                {showManageLocalUnitModal && (
                    <ConfigureLocalUnitsModal
                        onClose={setShowManageLocalUnitModalFalse}
                        onUpdate={handleLocalUnitsUpdate}
                    />
                )}
                {showExportLocalUnitsModal && (
                    <LocalUnitsExportModal onClose={setShowExportLocalUnitsModalFalse} />
                )}
            </Section>
        </Tabs>
    );
}

export default NationalSocietyLocalUnits;
