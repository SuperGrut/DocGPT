import type { SVGProps } from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number;
}

/** Shared wrapper: 24px grid, 1.75 stroke, color comes from `currentColor`. */
function Icon({ size = 16, children, ...rest }: IconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            {...rest}
        >
            {children}
        </svg>
    );
}

export const PlusIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 5v14M5 12h14" />
    </Icon>
);

export const MinusIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M5 12h14" />
    </Icon>
);

export const SearchIcon = (p: IconProps) => (
    <Icon {...p}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4 4" />
    </Icon>
);

export const MoreIcon = (p: IconProps) => (
    <Icon {...p}>
        <circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </Icon>
);

export const CopyIcon = (p: IconProps) => (
    <Icon {...p}>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </Icon>
);

export const CheckIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
);

export const CloseIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
);

export const ChevronDownIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M6 9l6 6 6-6" />
    </Icon>
);

export const ChevronRightIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M9 6l6 6-6 6" />
    </Icon>
);

export const ChevronLeftIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M15 6l-6 6 6 6" />
    </Icon>
);

export const ArrowUpIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 19V5M6 11l6-6 6 6" />
    </Icon>
);

export const ArrowDownIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 5v14M6 13l6 6 6-6" />
    </Icon>
);

export const StopIcon = (p: IconProps) => (
    <Icon {...p}>
        <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" />
    </Icon>
);

export const PencilIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 20l1-4.5L15.5 5a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z" />
        <path d="M14 7l3 3" />
    </Icon>
);

export const TrashIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 7h16" />
        <path d="M10 11v6M14 11v6" />
        <path d="M6 7l1 12a2 2 0 0 0 2 1.8h6a2 2 0 0 0 2-1.8L18 7" />
        <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
    </Icon>
);

export const SlidersIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 7h8M18 7h2M4 17h2M12 17h8" />
        <circle cx="15" cy="7" r="2.5" />
        <circle cx="9" cy="17" r="2.5" />
    </Icon>
);

export const LogoutIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
        <path d="M16 8l4 4-4 4M20 12H9" />
    </Icon>
);

export const SunIcon = (p: IconProps) => (
    <Icon {...p}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </Icon>
);

export const MoonIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z" />
    </Icon>
);

export const SidebarIcon = (p: IconProps) => (
    <Icon {...p}>
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
        <path d="M9.5 4.5v15" />
    </Icon>
);

export const PanelRightIcon = (p: IconProps) => (
    <Icon {...p}>
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
        <path d="M14.5 4.5v15" />
    </Icon>
);

export const DownloadIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14" />
    </Icon>
);

export const AlertIcon = (p: IconProps) => (
    <Icon {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5M12 16h.01" />
    </Icon>
);

export const RetryIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 12a8 8 0 0 1 14-5.3L20 9" />
        <path d="M20 4v5h-5" />
        <path d="M20 12a8 8 0 0 1-14 5.3L4 15" />
        <path d="M4 20v-5h5" />
    </Icon>
);

export const BoldIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M7 4.5h6a3.5 3.5 0 0 1 0 7H7z" />
        <path d="M7 11.5h7a3.75 3.75 0 0 1 0 7.5H7z" />
    </Icon>
);

export const ItalicIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M14 5h-4M14 19h-4M14.5 5l-5 14" />
    </Icon>
);

export const UnderlineIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M7 4v7a5 5 0 0 0 10 0V4" />
        <path d="M5 20h14" />
    </Icon>
);