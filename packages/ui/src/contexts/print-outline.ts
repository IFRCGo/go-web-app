import { createContext } from 'react';

export interface PrintOutlineSubsection {
    id: string;
    text: string;
}

export interface PrintOutlineSection extends PrintOutlineSubsection {
    subsections: PrintOutlineSubsection[];
}

// NOTE: undefined until the page is ready; PrintPage then reads its section headings
const PrintOutlineContext = createContext<PrintOutlineSection[] | undefined>(undefined);

export default PrintOutlineContext;
