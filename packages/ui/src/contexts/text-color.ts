import { createContext } from 'react';

import type { TextColorType } from '#utils/style';

// NOTE: the colour set by the nearest text around, so a text-like link
// inside light text can be light as well; undefined when none sets one
const TextColorContext = createContext<TextColorType | undefined>(undefined);

export default TextColorContext;
