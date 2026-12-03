import '@ifrc-go/ui/index.css';
import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { isNotDefined } from '@togglecorp/fujs';

import App from './App';

const webappRootId = 'webapp-root';
const webappRootElement = document.getElementById(webappRootId);

if (isNotDefined(webappRootElement)) {
    // eslint-disable-next-line no-console
    console.error(`Could not find html element with id '${webappRootId}'`);
} else {
    createRoot(webappRootElement).render(
        <StrictMode>
            <App />
        </StrictMode>,
    );
}
