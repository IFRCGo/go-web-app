import {
    CheckboxCircleLineIcon,
    CloseCircleLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    ListView,
    NumberDisplay,
    ProgressBar,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type BulkUploadResponse = NonNullable<GoApiResponse<'/api/v2/bulk-upload-local-unit/'>['results']>[number];
type BulkUploadEnumsResponse = NonNullable<GoApiResponse<'/api/v2/global-enums/'>['local_units_bulk_upload_status']>[number];
type BulkStatusKey = BulkUploadEnumsResponse['key'];

const BULK_UPLOAD_SUCCESS = 1 satisfies BulkStatusKey;
// const BULK_UPLOAD_FAILED = 2 satisfies BulkStatusKey;
const BULK_UPLOAD_PENDING = 3 satisfies BulkStatusKey;

interface Props {
    value: BulkUploadResponse | undefined;
    withBackground?: boolean;
}

function LocalUnitImportSummary(props: Props) {
    const {
        value,
        withBackground,
    } = props;
    const strings = useTranslation(i18n);

    const totalCount = isDefined(value)
        ? ((value.success_count ?? 0) + (value.failed_count ?? 0))
        : undefined;

    const processing = value?.status === BULK_UPLOAD_PENDING;

    return (
        <Section
            surface={withBackground ? 'contrast' : undefined}
            pending={processing}
            // NOTE: the processing message replaces the summary while the upload is processed
            empty={processing}
            messages={{ pending: strings.processingMessage }}
        >
            {isDefined(totalCount) && (
                <ProgressBar
                    value={value?.success_count}
                    totalValue={totalCount}
                    heading={resolveToComponent(
                        strings.rowsSuccessLabel,
                        {
                            numRows: (
                                <NumberDisplay
                                    value={value?.success_count}
                                />
                            ),
                            total: (
                                <NumberDisplay
                                    value={totalCount}
                                />
                            ),
                        },
                    )}
                    description={isDefined(value?.failed_count) && resolveToComponent(
                        strings.rowsFailedLabel,
                        {
                            numRows: value?.failed_count,
                        },
                    )}
                />
            )}
            <ListView layout="block">
                <DataDisplay
                    label={strings.statusLabel}
                    value={value?.status_details}
                    valueType="text"
                    variant="strong-value"
                    description={value?.status === BULK_UPLOAD_SUCCESS
                        ? (
                            <Text status="positive">
                                <CheckboxCircleLineIcon />
                            </Text>
                        ) : (
                            <Text status="negative">
                                <CloseCircleLineIcon />
                            </Text>
                        )}
                />
                {isDefined(value?.error_file) && (
                    <Link
                        external
                        href={value?.error_file}
                        variant="underline"
                        download
                    >
                        {strings.downloadErrorDetailFileLabel}
                    </Link>
                )}
                {isDefined(value?.file) && (
                    <Link
                        external
                        href={value?.file}
                        variant="underline"
                        download
                    >
                        {strings.downloadAttachedFileLabel}
                    </Link>
                )}
            </ListView>
        </Section>
    );
}

export default LocalUnitImportSummary;
