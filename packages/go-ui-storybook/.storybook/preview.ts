import type { Preview } from "@storybook/react";
import '@ifrc-go/ui/index.css';
import '../src/stories/index.css';

const preview: Preview = {
    parameters: {
        options: {
            // NOTE: the introduction, then the next library: how components
            // work together, then each component; the v2 stories follow
            storySort: {
                order: [
                    'Introduction',
                    'Next',
                    [
                        'Patterns',
                        [
                            'Page with tabs',
                            'Filtered list',
                            'Dashboard',
                            'Record details',
                            'Map with a panel',
                            'Form',
                            'Loading, empty and errors',
                        ],
                        'Components',
                        'Print',
                    ],
                    '*',
                ],
            },
        },
        // NOTE: the next stories show on Content, the white main area of a
        // page; Page is the grey around it (the header and the v2 stories)
        backgrounds: {
            values: [
                { name: 'Content', value: 'var(--go-ui-color-foreground)' },
                { name: 'Page', value: 'var(--go-ui-color-background)' },
            ],
        },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
    },
    tags: ["autodocs"]
};

export default preview;
