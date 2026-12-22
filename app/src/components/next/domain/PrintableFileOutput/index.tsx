import {
    PrintGrid,
    PrintImage,
    PrintLink,
} from '@ifrc-go/ui/next/print';

import {
    getFileNameFromUrl,
    isImageFile,
} from '#utils/common';

interface FileType {
    id: number;
    file?: string | null;
    caption?: string | null;
}

interface Props {
    files: FileType[] | null | undefined;
}

/**
 * The files attached to a part of an export: images with their captions,
 * then links to the other files, named after the file
 */
function PrintableFileOutput(props: Props) {
    const { files } = props;

    const imageFiles = files?.filter(({ file }) => isImageFile(file)) ?? [];
    const otherFiles = files?.filter(({ file }) => !isImageFile(file)) ?? [];

    if (imageFiles.length === 0 && otherFiles.length === 0) {
        return null;
    }

    return (
        <PrintGrid
            columns={1}
            variant="plain"
            spacing="md"
        >
            {imageFiles.length > 0 && (
                <PrintGrid
                    columns={1}
                    variant="plain"
                    spacing="4xs"
                >
                    {imageFiles.map((imageFile) => (
                        <PrintImage
                            key={imageFile.id}
                            src={imageFile.file}
                            alt=""
                            caption={imageFile.caption}
                        />
                    ))}
                </PrintGrid>
            )}
            {otherFiles.length > 0 && (
                <PrintGrid
                    columns={1}
                    variant="plain"
                    spacing="xs"
                >
                    {otherFiles.map((otherFile) => (
                        <PrintLink
                            key={otherFile.id}
                            href={otherFile.file}
                        >
                            {getFileNameFromUrl(otherFile.file)}
                        </PrintLink>
                    ))}
                </PrintGrid>
            )}
        </PrintGrid>
    );
}

export default PrintableFileOutput;
