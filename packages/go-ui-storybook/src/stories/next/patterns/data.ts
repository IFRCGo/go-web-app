// NOTE: sample data shared by the pattern stories; it is made up

export interface Operation {
    id: number;
    name: string;
    country: string;
    hazard: string;
    type: 'DREF' | 'Emergency Appeal';
    startDate: string;
    people: number | null;
    funded: number;
    status: 'Active' | 'Closed';
}

export const operations: Operation[] = [
    {
        id: 1,
        name: 'Nepal Floods',
        country: 'Nepal',
        hazard: 'Flood',
        type: 'DREF',
        startDate: '2026-08-02',
        people: 75000,
        funded: 100,
        status: 'Active',
    },
    {
        id: 2,
        name: 'Cyclone Remal',
        country: 'Bangladesh',
        hazard: 'Cyclone',
        type: 'Emergency Appeal',
        startDate: '2026-05-26',
        people: 820000,
        funded: 42.5,
        status: 'Active',
    },
    {
        id: 3,
        name: 'Kenya Drought',
        country: 'Kenya',
        hazard: 'Drought',
        type: 'Emergency Appeal',
        startDate: '2026-02-14',
        people: 520000,
        funded: 67,
        status: 'Active',
    },
    {
        id: 4,
        name: 'Western Afghanistan Earthquake',
        country: 'Afghanistan',
        hazard: 'Earthquake',
        type: 'Emergency Appeal',
        startDate: '2025-10-08',
        people: 275000,
        funded: 88,
        status: 'Closed',
    },
    {
        id: 5,
        name: 'Malawi Cholera',
        country: 'Malawi',
        hazard: 'Epidemic',
        type: 'DREF',
        startDate: '2025-12-01',
        people: null,
        funded: 0,
        status: 'Closed',
    },
    {
        id: 6,
        name: 'Peru Cold Wave',
        country: 'Peru',
        hazard: 'Cold wave',
        type: 'DREF',
        startDate: '2026-06-18',
        people: 12000,
        funded: 100,
        status: 'Active',
    },
];

export const statusOptions = [
    { key: 'Active', label: 'Active' },
    { key: 'Closed', label: 'Closed' },
];

export const typeOptions = [
    { key: 'DREF', label: 'DREF' },
    { key: 'Emergency Appeal', label: 'Emergency Appeal' },
];

export function optionKeySelector(option: { key: string }) {
    return option.key;
}

export function optionLabelSelector(option: { label: string }) {
    return option.label;
}

export interface Sector {
    key: string;
    label: string;
    value: number;
}

export const sectors: Sector[] = [
    { key: 'health', label: 'Health (public)', value: 2370 },
    { key: 'wash', label: 'WASH', value: 1816 },
    { key: 'livelihoods', label: 'Livelihoods and basic needs', value: 1651 },
    { key: 'shelter', label: 'Shelter', value: 1624 },
    { key: 'ns', label: 'National Society strengthening', value: 975 },
];

export const sourceTypes = [
    { key: 'dref', label: 'DREF', color: 'var(--go-ui-color-primary-blue)' },
    { key: 'appeal', label: 'Emergency Appeal', color: 'var(--go-ui-color-primary-red)' },
];

export const years = Array.from({ length: 8 }, (_, index) => new Date(2019 + index, 0, 1));

/** Sources per year and type, for a time series */
export function getSourceCount(key: string, date: Date) {
    const index = date.getFullYear() - 2019;
    return key === 'dref' ? 40 + index * 18 : 70 - index * 4;
}

export interface Event {
    id: number;
    name: string;
    hazard: string;
    people: number;
    countries: string;
}

export const events: Event[] = [
    {
        id: 1,
        name: 'Cyclone Remal',
        hazard: 'Cyclone',
        people: 820000,
        countries: 'Bangladesh, India',
    },
    {
        id: 2,
        name: 'Floods in the Terai region of southern Nepal',
        hazard: 'Flood',
        people: 410000,
        countries: 'Nepal',
    },
    {
        id: 3,
        name: 'Earthquake in western Afghanistan',
        hazard: 'Earthquake',
        people: 120000,
        countries: 'Afghanistan',
    },
];
