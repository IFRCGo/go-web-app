// NOTE: @ifrc-go/ui/next/print is the print family for exports (decision 75):
// the A4 export look, page breaks and the ready marker the PDF service waits
// for. Only export views use it.
export type { Props as PrintCellProps } from './components/PrintCell';
export { default as PrintCell } from './components/PrintCell';
export type {
    Props as PrintDataDisplayProps,
    PrintDataDisplaySeverity,
    PrintDataDisplayVariant,
} from './components/PrintDataDisplay';
export { default as PrintDataDisplay } from './components/PrintDataDisplay';
export type { Props as PrintDescriptionProps } from './components/PrintDescription';
export { default as PrintDescription } from './components/PrintDescription';
export type {
    PrintDiffSegment,
    Props as PrintDiffTextProps,
} from './components/PrintDiffText';
export { default as PrintDiffText } from './components/PrintDiffText';
export type { Props as PrintGridProps } from './components/PrintGrid';
export { default as PrintGrid } from './components/PrintGrid';
export type { PrintCellSpacing } from './components/PrintGrid/cell';
export type { Props as PrintHeadingProps } from './components/PrintHeading';
export { default as PrintHeading } from './components/PrintHeading';
export type { Props as PrintImageProps } from './components/PrintImage';
export { default as PrintImage } from './components/PrintImage';
export type { Props as PrintLinkProps } from './components/PrintLink';
export { default as PrintLink } from './components/PrintLink';
export type { Props as PrintPageProps } from './components/PrintPage';
export { default as PrintPage } from './components/PrintPage';
export type { Props as PrintSectionProps } from './components/PrintSection';
export { default as PrintSection } from './components/PrintSection';
export type { Props as PrintSignatureProps } from './components/PrintSignature';
export { default as PrintSignature } from './components/PrintSignature';
export type { Props as PrintTableOfContentsProps } from './components/PrintTableOfContents';
export { default as PrintTableOfContents } from './components/PrintTableOfContents';
