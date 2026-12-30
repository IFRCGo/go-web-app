import { createContext } from 'react';

export interface FilterBarContextValue {
    /** Some filter is set */
    filtered?: boolean;
    /** Clears every filter */
    onClear?: () => void;
}

// NOTE: a Section passes down its filtered state and how to clear it (from
// its paged list or its own props), so a FilterBar in its slot needs neither
const FilterBarContext = createContext<FilterBarContextValue>({});

export default FilterBarContext;
