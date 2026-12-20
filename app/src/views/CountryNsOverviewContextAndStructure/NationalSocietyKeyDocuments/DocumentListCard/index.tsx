import {
    Card,
    ListView,
} from '@ifrc-go/ui/next';

import DocumentListItem from '#components/next/DocumentListItem';
import { type GoApiResponse } from '#utils/restRequest';

type GetKeyDocumentResponse = GoApiResponse<'/api/v2/country-document/'>;
type KeyDocumentItem = NonNullable<GetKeyDocumentResponse['results']>[number];

interface Props {
    label: string;
    documents: KeyDocumentItem[];
}

function DocumentListCard(props: Props) {
    const {
        label,
        documents,
    } = props;

    return (
        <Card
            heading={label}
            withEllipsizedHeading
            withScrollableContent
        >
            <ListView
                layout="block"
                layoutOptions={{ withSeparators: true }}
            >
                {documents.map((document) => (
                    <DocumentListItem
                        key={document.id}
                        name={document.name}
                        date={document.year_text}
                        href={document.url}
                    />
                ))}
            </ListView>
        </Card>
    );
}

export default DocumentListCard;
