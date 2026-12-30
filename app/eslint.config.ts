import { FlatCompat } from '@eslint/eslintrc';
import js from '@eslint/js';
import json from "@eslint/json";
import tseslint from "typescript-eslint";
import process from 'process';
import { Linter } from 'eslint';
import compatPlugin from 'eslint-plugin-compat';

import goUiNext from './scripts/eslint/go-ui-next';
import i18nUsage from './scripts/eslint/i18n-usage';

const dirname = process.cwd();

const compat = new FlatCompat({
    baseDirectory: dirname,
    resolvePluginsRelativeTo: dirname,
});

const appConfigs = compat.config({
    env: {
        node: true,
        browser: true,
        es2020: true,
    },
    root: true,
    extends: [
        'airbnb',
        'airbnb/hooks',
        'plugin:@typescript-eslint/recommended',
        'plugin:react-hooks/recommended',
    ],
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
    },
    plugins: [
        '@typescript-eslint',
        'react-refresh',
        'simple-import-sort',
        'import-newlines',
    ],
    settings: {
        'import/parsers': {
            '@typescript-eslint/parser': ['.ts', '.tsx']
        },
        'import/resolver': {
            typescript: {
                project: [
                    './tsconfig.json',
                ],
            },
        },
    },
    rules: {
        'react-refresh/only-export-components': 'warn',

        'no-unused-vars': 0,
        '@typescript-eslint/no-unused-vars': 1,

        'no-use-before-define': 0,
        '@typescript-eslint/no-use-before-define': 1,

        'no-shadow': 0,
        '@typescript-eslint/no-shadow': ['error'],

        '@typescript-eslint/consistent-type-imports': [
            'warn',
            {
                disallowTypeAnnotations: false,
                fixStyle: 'inline-type-imports',
                prefer: 'type-imports',
            },
        ],

        'import/no-extraneous-dependencies': [
            'error',
            {
                devDependencies: [
                    '**/*.test.{ts,tsx}',
                    'eslint.config.js',
                    'postcss.config.cjs',
                    'stylelint.config.cjs',
                    'vite.config.ts',
                ],
                optionalDependencies: false,
            },
        ],

        indent: ['error', 4, { SwitchCase: 1 }],

        'import/no-cycle': ['error', { allowUnsafeDynamicCyclicDependency: true }],

        'react/react-in-jsx-scope': 'off',
        'camelcase': 'off',

        'react/jsx-indent': ['error', 4],
        'react/jsx-indent-props': ['error', 4],
        'react/jsx-max-props-per-line': ['error', { maximum: 1, when: 'always' }],
        'react/jsx-filename-extension': ['error', { extensions: ['.js', '.jsx', '.ts', '.tsx'] }],

        'import/extensions': ['off', 'never'],

        'react-hooks/rules-of-hooks': 'error',
        'react-hooks/exhaustive-deps': 'warn',

        'react-hooks/preserve-manual-memoization': 'error',
        'react-hooks/refs': 'error',
        'react-hooks/set-state-in-effect': 'error',
        'react-hooks/immutability': 'error',

        'react/require-default-props': ['warn', { ignoreFunctionalComponents: true }],
        'simple-import-sort/imports': 'warn',
        'simple-import-sort/exports': 'warn',
        'import-newlines/enforce': ['warn', 1],
    },
    overrides: [
        {
            files: ['*.js', '*.jsx', '*.ts', '*.tsx'],
            rules: {
                'simple-import-sort/imports': [
                    'error',
                    {
                        'groups': [
                            // side effect imports
                            ['^\\u0000'],
                            // packages `react` related packages come first
                            ['^react', '^@?\\w'],
                            // internal packages
                            ['^#.+$'],
                            // parent imports. Put `..` last
                            // other relative imports. Put same-folder imports and `.` last
                            ['^\\.\\.(?!/?$)', '^\\.\\./?$', '^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
                            // style imports
                            ['^.+\\.json$', '^.+\\.module.css$'],
                        ]
                    }
                ]
            }
        }
    ]
}).map((conf: object) => ({
    ...conf,
    files: ['src/**/*.tsx', 'src/**/*.jsx', 'src/**/*.ts', 'src/**/*.js'],
    ignores: [
        "node_modules/",
        "build/",
        "coverage/",
        'src/generated/types.ts'
    ],
}));

const otherConfig: Linter.Config = {
    files: ['*.js', '*.ts', '*.cjs'],
    ...js.configs.recommended,
};

// NOTE: browser APIs are checked against the root browserslist (Baseline widely available)
const compatConfig: Linter.Config = {
    ...compatPlugin.configs['flat/recommended'],
    files: ['src/**/*.tsx', 'src/**/*.ts'],
};

const jsonConfig: Linter.Config = {
    files: ['**/*.json'],
    language: 'json/json',
    rules: {
        'json/no-duplicate-keys': 'error',
        'json/no-empty-keys': 'error',
        'i18n-usage/ensure-i18n-keys-used': 'warn',
    },
};

// NOTE: guards for @ifrc-go/ui/next
const nextImportRestrictions = [
    {
        name: '@ifrc-go/ui/next/base',
        message: 'Building blocks are for app/src/components only; views use @ifrc-go/ui/next.',
    },
    {
        name: '@ifrc-go/ui/next',
        importNames: ['Link', 'MenuItem', 'NavigationTab', 'Page'],
        message: 'Use the app wrapper from #components, which maps route keys and app concerns.',
    },
];

const exportViewFiles = ['src/views/*Export/**/*.tsx', 'src/views/*Export/**/*.ts'];

const viewsConfig: Linter.Config = {
    files: ['src/views/**/*.tsx', 'src/views/**/*.ts'],
    ignores: exportViewFiles,
    rules: {
        'no-restricted-imports': ['error', {
            paths: [
                ...nextImportRestrictions,
                {
                    name: '@ifrc-go/ui/next/print',
                    message: 'The print family is for export views (views/*Export) only.',
                },
            ],
        }],
        'go-ui-next/no-styling-props': 'warn',
    },
};

const exportViewsConfig: Linter.Config = {
    files: exportViewFiles,
    rules: {
        'no-restricted-imports': ['error', {
            paths: [
                ...nextImportRestrictions,
                {
                    name: '@ifrc-go/ui/next/print',
                    importNames: ['PrintPage'],
                    message: 'Use #components/next/PrintPage, which adds the IFRC logo and the ready marker the PDF service waits for.',
                },
            ],
        }],
        'go-ui-next/no-styling-props': 'warn',
    },
};

// const i18nJsonConfig = {
//     files: ['**/i18n.json'],
//     language: 'json/json',
//     rules: {
//         'i18n-usage/ensure-i18n-keys-used': 'warn',
//     },
// };

const config = tseslint.config(
    {
        plugins: {
            json,
            'go-ui-next': goUiNext,
            'i18n-usage': i18nUsage,
        },
    },
    ...appConfigs,
    otherConfig,
    jsonConfig,
    compatConfig,
    viewsConfig,
    exportViewsConfig,
    // i18nJsonConfig,
    ...tseslint.configs.recommended
);

export default config;
