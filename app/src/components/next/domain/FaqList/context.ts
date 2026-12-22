import { createContext } from 'react';

/** The group name shared by the questions of one FaqList */
const FaqGroupContext = createContext<string | undefined>(undefined);

export default FaqGroupContext;
