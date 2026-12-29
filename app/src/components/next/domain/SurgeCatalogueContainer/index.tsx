import {
    useEffect,
    useRef,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Image,
    ListView,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import useLink from '#hooks/domain/useLink';
import { type WrappedRoutes } from '#routes';

import i18n from './i18n.json';

interface ImageListItem {
    src: string;
    /** Names the photo; a photo without one is treated as decorative */
    caption?: string;
}

interface Props {
    heading: React.ReactNode;
    description?: React.ReactNode;
    children: React.ReactNode;
    /** Shows a link back to this route, the parent catalogue page */
    backLinkTo?: keyof WrappedRoutes;
    imageList?: ImageListItem[];
}

/** A surge catalogue page: its title, introduction, photos and sections */
function SurgeCatalogueContainer(props: Props) {
    const {
        heading,
        description,
        children,
        backLinkTo,
        imageList,
    } = props;

    const strings = useTranslation(i18n);
    const { to: backLinkHref } = useLink({ external: false, to: backLinkTo });
    const elementRef = useRef<HTMLDivElement>(null);

    // NOTE: the sidebar is taller than most pages, so a page opened from low in it is off screen
    useEffect(() => {
        const element = elementRef.current;
        if (isNotDefined(element)) {
            return;
        }
        const { top } = element.getBoundingClientRect();
        if (top < 0 || top > window.innerHeight) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, []);

    return (
        <TabPage
            elementRef={elementRef}
            heading={heading}
            backLink={isDefined(backLinkTo) ? {
                href: backLinkHref,
                label: strings.surgeCatalogueContainerGoBack,
            } : undefined}
            description={isDefined(description) ? (
                <ListView layout="block">
                    {description}
                </ListView>
            ) : undefined}
        >
            {isDefined(imageList) && (
                <ListView
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 6 }}
                >
                    {imageList.map((image) => (
                        <Image
                            key={image.src}
                            src={image.src}
                            alt={image.caption ?? ''}
                            caption={image.caption}
                            withoutCaption
                            size="md"
                            expandable
                        />
                    ))}
                </ListView>
            )}
            {children}
        </TabPage>
    );
}

export default SurgeCatalogueContainer;
