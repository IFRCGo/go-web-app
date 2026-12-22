import PrintGridContext from '#contexts/print-grid';

interface Props {
    children?: React.ReactNode;
}

/**
 * The content of a cell: it is not part of the grid, so print components
 * inside it (a description in a list item, a paragraph as a value) render
 * as plain blocks instead of cells
 */
function CellContent(props: Props) {
    const { children } = props;

    return (
        <PrintGridContext.Provider value={undefined}>
            {children}
        </PrintGridContext.Provider>
    );
}

export default CellContent;
