import {
    useCallback,
    useContext,
    useMemo,
} from 'react';
import {
    CloseLineIcon,
    SearchLineIcon,
} from '@ifrc-go/icons';
import {
    _cs,
    isDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import FilterBarContext from '#contexts/filter-bar';
import FormStateContext from '#contexts/form-state';
import useTranslation from '#hooks/useTranslation';
import ChipLayout from '#next/base/ChipLayout';
import InlineLayout from '#next/base/InlineLayout';
import ListLayout from '#next/base/ListLayout';
import TextLayout from '#next/base/TextLayout';
import { resolveToString } from '#utils/translation';

import Button from '../Button';
import TextInput from '../TextInput';

import i18n from './i18n.json';
import styles from './styles.module.css';

/** A filter that is set, shown as a removable tag */
export interface SelectedFilter {
    key: string;
    label: string;
    onRemove: () => void;
}

function handleSelectedFilterRemove(selectedFilter: SelectedFilter) {
    selectedFilter.onRemove();
}

export interface Props {
    className?: string;
    /** The filter inputs; their labels become their placeholders */
    children?: React.ReactNode;
    /** The search text; with `onSearchTextChange`, a search field opens the second row */
    searchText?: string | null;
    onSearchTextChange?: (value: string | undefined) => void;
    /** The search field's placeholder and name; defaults to "Search" */
    searchLabel?: string;
    /** A switch between views of the filtered content (map and list); ends the filter row */
    viewSwitch?: React.ReactNode;
    /** Actions on what is filtered, such as an export; end the second row */
    actions?: React.ReactNode;
    /** Any filter is set; in a Section, defaults to the Section's */
    filtered?: boolean;
    /** Shows Clear Filters; in a Section, defaults to the Section's (or its list's) */
    onClear?: () => void;
    /**
     * Applies the filters by hand: with it, the inputs wait for Apply Filters;
     * without it, they apply as they change
     */
    onApply?: () => void;
    /** The inputs hold changes that Apply Filters has not applied yet */
    withUnappliedChanges?: boolean;
    /** The applied filters, each removable on its own */
    selectedFilters?: SelectedFilter[];
}

/**
 * The filters of a list, map or chart: a row of inputs ending with a view
 * switch, a row with the search, Clear and Apply Filters and actions such as
 * an export, and the selected filters as removable tags. It works on its own
 * or in a Section's `filterBar`.
 */
function FilterBar(props: Props) {
    const {
        className,
        children,
        searchText,
        onSearchTextChange,
        searchLabel,
        viewSwitch,
        actions,
        filtered: filteredFromProps,
        onClear: onClearFromProps,
        onApply,
        withUnappliedChanges,
        selectedFilters,
    } = props;

    const strings = useTranslation(i18n);
    const filterBarContext = useContext(FilterBarContext);
    const filtered = filteredFromProps ?? filterBarContext.filtered;
    const onClear = onClearFromProps ?? filterBarContext.onClear;
    const parentFormState = useContext(FormStateContext);
    const inputsFormState = useMemo(
        () => ({
            ...parentFormState,
            inputVariant: 'form' as const,
            withLabelsAsPlaceholders: true,
        }),
        [parentFormState],
    );

    const withManualApply = isDefined(onApply);
    const resolvedSearchLabel = searchLabel ?? strings.filterBarSearchLabel;

    // NOTE: applied as they change, the filters clear from a quiet link after
    // the inputs; applied by hand, Clear sits with Apply and stays visible
    const clearButton = isDefined(onClear) && (withManualApply || filtered) && (
        <Button
            name={undefined}
            variant={withManualApply ? 'secondary' : 'tertiary'}
            onClick={onClear}
            disabled={!filtered}
        >
            {strings.filterBarClearLabel}
        </Button>
    );

    const applyButton = withManualApply && (
        <Button
            name={undefined}
            variant="primary"
            onClick={onApply}
            disabled={!withUnappliedChanges}
        >
            {strings.filterBarApplyLabel}
        </Button>
    );

    const handleButtonClick = useCallback(
        () => onSearchTextChange?.(undefined),
        [onSearchTextChange],
    );

    const searchInput = isDefined(onSearchTextChange) && (
        <TextInput
            className={styles.search}
            name="search"
            type="search"
            variant="general"
            ariaLabel={resolvedSearchLabel}
            placeholder={resolvedSearchLabel}
            value={searchText}
            onChange={onSearchTextChange}
            before={<SearchLineIcon />}
            actions={isTruthyString(searchText) && (
                <Button
                    name={undefined}
                    variant="icon"
                    onClick={handleButtonClick}
                    ariaLabel={strings.filterBarClearSearchLabel}
                >
                    <CloseLineIcon />
                </Button>
            )}
        />
    );

    const secondRowActions = (withManualApply || isDefined(actions)) && (
        <ListLayout
            className={styles.secondRowActions}
            layout="inline"
            spacing="sm"
            wrap
        >
            {withManualApply && clearButton}
            {applyButton}
            {actions}
        </ListLayout>
    );

    const rowClearButton = !withManualApply && clearButton;
    const hasSelectedFilters = isDefined(selectedFilters) && selectedFilters.length > 0;

    return (
        <search className={_cs(styles.filterBar, className)}>
            <ListLayout
                layout="block"
                spacing="md"
            >
                {(isDefined(children) || isDefined(viewSwitch) || rowClearButton) && (
                    <InlineLayout
                        after={viewSwitch}
                        // NOTE: a view switch is wide, and would leave a phone no room for inputs
                        wrapBreakpoint="lg"
                    >
                        <FormStateContext.Provider value={inputsFormState}>
                            <ListLayout
                                className={styles.inputs}
                                layout="inline"
                                spacing="sm"
                                wrap
                            >
                                {children}
                                {rowClearButton}
                            </ListLayout>
                        </FormStateContext.Provider>
                    </InlineLayout>
                )}
                {(searchInput || secondRowActions) && (
                    <ListLayout
                        layout="inline"
                        spacing="sm"
                        wrap
                        alignItems="center"
                    >
                        {searchInput}
                        {secondRowActions}
                    </ListLayout>
                )}
                {hasSelectedFilters && (
                    <ListLayout
                        layout="inline"
                        spacing="xs"
                        wrap
                        alignItems="center"
                    >
                        <TextLayout
                            as="span"
                            textColor="light"
                            textSize="sm"
                        >
                            {strings.filterBarSelectedLabel}
                        </TextLayout>
                        {selectedFilters.map((selectedFilter) => (
                            <ChipLayout
                                key={selectedFilter.key}
                                fill="soft"
                                label={selectedFilter.label}
                                trailing={(
                                    <Button
                                        name={selectedFilter}
                                        variant="icon"
                                        onClick={handleSelectedFilterRemove}
                                        ariaLabel={resolveToString(
                                            strings.filterBarRemoveLabel,
                                            { label: selectedFilter.label },
                                        )}
                                    >
                                        <CloseLineIcon />
                                    </Button>
                                )}
                            />
                        ))}
                    </ListLayout>
                )}
            </ListLayout>
        </search>
    );
}

export default FilterBar;
