import { defineConfig, Schema } from '@julr/vite-plugin-validate-env';

// NOTE: Only the standalone app reads these. When embedded, the host passes
// the same values to the NationalRiskWatch component.
export default defineConfig({
    APP_TITLE: Schema.string(),
    APP_ENVIRONMENT: (key, value) => {
        // NOTE: APP_ENVIRONMENT_PLACEHOLDER is meant to be used with image builds
        // The value will be later replaced with the actual value
        const regex = /^production|staging|testing|alpha-\d+|development|APP_ENVIRONMENT_PLACEHOLDER$/;
        const valid = !!value && (value.match(regex) !== null);
        if (!valid) {
            throw new Error(`Value for environment variable "${key}" must match regex "${regex}", instead received "${value}"`);
        }
        return value as ('production' | 'staging' | 'testing' | `alpha-${number}` | 'development' | 'APP_ENVIRONMENT_PLACEHOLDER');
    },
    APP_MAPBOX_ACCESS_TOKEN: Schema.string(),
    APP_NRW_API_ENDPOINT: Schema.string({ format: 'url', protocol: true, tld: false }),
});
