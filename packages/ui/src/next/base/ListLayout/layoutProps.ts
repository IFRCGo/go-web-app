import {
    type LayoutOptions,
    type LayoutType,
    type Props,
} from '.';

/** The props of a list for a layout and its options, which views keep in two props */
function getLayoutProps<L extends LayoutType>(
    layout: L | undefined,
    layoutOptions: LayoutOptions<L> | undefined,
) {
    // NOTE: TypeScript cannot match the options to a layout kept in another
    // variable, so the pair is asserted to be one of the layouts here, once
    return { layout, ...layoutOptions } as Props;
}

export default getLayoutProps;
