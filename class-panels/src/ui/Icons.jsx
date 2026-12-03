/* Bespoke hand-inked SVG icon set for ClassPanels — zero system emojis.
   Every icon shares a consistent 2px rounded-cap ink stroke so buttons,
   tabs, popovers, and the Room Designer read as one drawn set. */

const S = ({ size = 16, children, className, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={{ flexShrink: 0, display: 'inline-block', ...style }}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const IconTimer = p => (
  <S {...p}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.8 1.6M9 2h6M12 2v3" />
  </S>
);

export const IconSeating = p => (
  <S {...p}>
    <rect x="3" y="4" width="7.5" height="6" rx="1.5" />
    <rect x="13.5" y="4" width="7.5" height="6" rx="1.5" />
    <rect x="3" y="14" width="7.5" height="6" rx="1.5" />
    <rect x="13.5" y="14" width="7.5" height="6" rx="1.5" />
  </S>
);

export const IconGroups = p => (
  <S {...p}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 19c0-3 2.5-5 6-5s6 2 6 5" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M17 14c2.2 0 4 1.5 4 4.2" />
  </S>
);

export const IconChecklist = p => (
  <S {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M3 10h18M9 4v16M13 15l2 2 4-4" />
  </S>
);

export const IconColdCall = p => (
  <S {...p}>
    <path d="M12 3l2.2 5.2L20 9l-4.2 3.8L17 19l-5-3-5 3 1.2-6.2L4 9l5.8-.8Z" />
  </S>
);

export const IconStudio = p => (
  <S {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </S>
);

export const IconRoom = p => (
  <S {...p}>
    <path d="M3 7l9-4 9 4v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    <path d="M9 20v-7h6v7" />
  </S>
);

export const IconDice = p => (
  <S {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3.2" />
    <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
  </S>
);

export const IconShuffle = p => (
  <S {...p}>
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </S>
);

export const IconLock = p => (
  <S {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </S>
);

export const IconUnlock = p => (
  <S {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 7.5-1.8" />
  </S>
);

export const IconFlag = p => (
  <S {...p}>
    <path d="M5 3v18" />
    <path d="M5 4h13l-2.6 4.5L18 13H5" />
  </S>
);

export const IconSync = p => (
  <S {...p}>
    <path d="M4 9h14M15 6l3 3-3 3" />
    <path d="M20 15H6M9 12l-3 3 3 3" />
  </S>
);

export const IconArrowDown = p => (
  <S {...p}>
    <path d="M12 4v14M6 13l6 6 6-6" />
  </S>
);

export const IconArrowRight = p => (
  <S {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </S>
);

export const IconArrowLeft = p => (
  <S {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </S>
);

export const IconChevronDown = p => (
  <S {...p}>
    <path d="m6 9 6 6 6-6" />
  </S>
);

export const IconChevronUp = p => (
  <S {...p}>
    <path d="m18 15-6-6-6 6" />
  </S>
);

export const IconPlus = p => (
  <S {...p}>
    <path d="M12 5v14M5 12h14" />
  </S>
);

export const IconMinus = p => (
  <S {...p}>
    <path d="M5 12h14" />
  </S>
);

export const IconClose = p => (
  <S {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </S>
);

export const IconCheck = p => (
  <S {...p}>
    <path d="M4 12.5 9.5 18 20 6" />
  </S>
);

export const IconUndo = p => (
  <S {...p}>
    <path d="M4 9h10a5 5 0 1 1 0 10H9" />
    <path d="M8 5 4 9l4 4" />
  </S>
);

export const IconRotate = p => (
  <S {...p}>
    <path d="M21 12a9 9 0 1 1-2.7-6.4L21 8" />
    <path d="M21 3v5h-5" />
  </S>
);

export const IconTrash = p => (
  <S {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </S>
);

export const IconCopy = p => (
  <S {...p}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </S>
);

export const IconSave = p => (
  <S {...p}>
    <path d="M5 4h11l3 3v13H5Z" />
    <path d="M8 4v5h7V4M8 20v-6h8v6" />
  </S>
);

export const IconCamera = p => (
  <S {...p}>
    <path d="M4 8h3l2-3h6l2 3h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8Z" />
    <circle cx="12" cy="14" r="3.5" />
  </S>
);

export const IconHistory = p => (
  <S {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5M12 7v5l3 2" />
  </S>
);

export const IconFolder = p => (
  <S {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </S>
);

export const IconSettings = p => (
  <S {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </S>
);

export const IconHelp = p => (
  <S {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 0 1 5 .5c0 2-2.5 2-2.5 4" />
    <circle cx="12" cy="17.5" r="0.8" fill="currentColor" stroke="none" />
  </S>
);

export const IconProjector = p => (
  <S {...p}>
    <path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4" />
  </S>
);

export const IconFit = p => (
  <S {...p}>
    <path d="M3 8V4h4M21 8V4h-4M3 16v4h4M21 16v4h-4" />
    <rect x="8" y="8" width="8" height="8" rx="1.5" />
  </S>
);

export const IconTag = p => (
  <S {...p}>
    <path d="M3 12V4h8l9 9-8 8Z" />
    <circle cx="7.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
  </S>
);

export const IconRules = p => (
  <S {...p}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </S>
);

export const IconAlert = p => (
  <S {...p}>
    <path d="M12 3 2 20h20Z" />
    <path d="M12 10v4" />
    <circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none" />
  </S>
);

export const IconSound = p => (
  <S {...p}>
    <path d="M4 10v4h4l5 4V6l-5 4Z" />
    <path d="M17 9a4.5 4.5 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11" />
  </S>
);

export const IconBell = p => (
  <S {...p}>
    <path d="M6 16h12l-1.5-2.5V10a4.5 4.5 0 1 0-9 0v3.5Z" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </S>
);

export const IconSun = p => (
  <S {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </S>
);

export const IconChalkboard = p => (
  <S {...p}>
    <rect x="3" y="4" width="18" height="13" rx="2" />
    <path d="M2 17h20M8 10h6M8 13h3" />
  </S>
);

export const IconSearch = p => (
  <S {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </S>
);

export const IconMove = p => (
  <S {...p}>
    <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
  </S>
);

export const IconLasso = p => (
  <S {...p}>
    <ellipse cx="12" cy="10" rx="8" ry="5.5" strokeDasharray="3.5 2.5" />
    <path d="M9 15.2c-1 2.5-3 3.8-4.5 3.8" />
    <circle cx="9" cy="15.2" r="1.4" fill="currentColor" stroke="none" />
  </S>
);

export const IconSink = p => (
  <S {...p}>
    <rect x="3" y="10" width="18" height="10" rx="2" />
    <path d="M12 10V6a2 2 0 0 1 4 0v1" />
    <circle cx="12" cy="15" r="1.5" />
  </S>
);

export const IconAquarium = p => (
  <S {...p}>
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <path d="M6.5 13.5c2-1.8 4-1.8 6 0s3.5 1.8 5 0" />
    <circle cx="9.5" cy="10.8" r="1.1" fill="currentColor" stroke="none" />
  </S>
);

export const IconPlant = p => (
  <S {...p}>
    <path d="M7.5 20h9l1-5.5h-11Z" />
    <path d="M12 14.5V7" />
    <path d="M12 11c-3.2 0-5.2-2-5.2-5 3.2 0 5.2 2 5.2 5Z" />
    <path d="M12 9c3.2 0 5.2-2 5.2-5-3.2 0-5.2 2-5.2 5Z" />
  </S>
);

export const IconTrapezoid = p => (
  <S {...p}>
    <polygon points="7,6 17,6 21,18 3,18" />
  </S>
);

export const IconHexagon = p => (
  <S {...p}>
    <polygon points="7,4 17,4 21,12 17,20 7,20 3,12" />
    <line x1="3" y1="12" x2="21" y2="12" strokeDasharray="2.5 2.5" />
  </S>
);

export const IconGrip = p => (
  <S {...p}>
    <circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none" />
  </S>
);

export const IconDownload = p => (
  <S {...p}>
    <path d="M12 4v11M7 11l5 5 5-5M4 20h16" />
  </S>
);

export const IconUpload = p => (
  <S {...p}>
    <path d="M12 16V5M7 9l5-5 5 5M4 20h16" />
  </S>
);

export const IconEye = p => (
  <S {...p}>
    <path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z" />
    <circle cx="12" cy="12" r="2.8" />
  </S>
);

export const IconEyeOff = p => (
  <S {...p}>
    <path d="M3 3l18 18M10.5 6.2A9.8 9.8 0 0 1 12 6c6.2 0 10 6 10 6a16 16 0 0 1-3.4 4M6.2 8.2A15.8 15.8 0 0 0 2 12s3.8 6 10 6a9.8 9.8 0 0 0 3.2-.5" />
  </S>
);
