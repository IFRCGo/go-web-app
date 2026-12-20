// FIXME: move to @ifrc-go/icons, which has no flag icon yet; this is Remix
// Icon's flag-line (Apache 2.0), the set the GO icons are drawn from
function FlagLineIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            width="1em"
            height="1em"
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
        >
            <path d="M3 3h9.382a1 1 0 0 1 .894.553L14 5h6a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-6.382a1 1 0 0 1-.894-.553L12 16H5v6H3V3zm2 2v9h8.236l1 2H19V7h-6.236l-1-2H5z" />
        </svg>
    );
}

export default FlagLineIcon;
