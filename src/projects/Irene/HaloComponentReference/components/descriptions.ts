export interface ComponentMeta {
  description: string;
  aliases?: string[];
  seeAlso?: string;
}

const descriptions: Record<string, ComponentMeta> = {
  // ── Templates ────────────────────────────────────────────────────────────
  'product-shell': {
    description:
      'The full application chrome used across all Datasite products. Combines a collapsible left nav rail, a top bar with search and global actions, and a scrollable main content area. Nav items, product name, and user identity are all configurable per product context.',
    aliases: ['App shell', 'Nav shell', 'Chrome', 'Layout'],
    seeAlso: 'Use DatasitePrototypeShell from ~/shared for all prototype work. Pass productMode to get the correct nav item set for each product, or supply navItems directly for custom configurations.',
  },
  // ── Inputs ──────────────────────────────────────────────────────────────
  autocomplete: {
    description:
      'A text input that filters and suggests options from a list as the user types. Supports single selection, multi-select with tags, and free-form entry.',
    aliases: ['Combobox', 'Typeahead', 'Search select'],
    seeAlso: 'Use Select when the list is short and browsable. Use Autocomplete when the list is long or the user might type instead of scroll.',
  },
  button: {
    description:
      'Triggers an action or event — submitting a form, opening a dialog, confirming a destructive operation. Comes in contained, outlined, and text variants.',
    aliases: ['CTA', 'Action button'],
    seeAlso: 'Not to be confused with Button Group (multiple related actions in a row) or Toggle Button Group (mutually exclusive mode selection).',
  },
  'button-group': {
    description:
      'A row of buttons that share a visual border, used to present a set of related actions together (e.g. Bold / Italic / Underline in a toolbar).',
    aliases: ['Toolbar buttons', 'Action group'],
    seeAlso: 'Not to be confused with Toggle Button Group, where selecting one option deselects the others. Button Group buttons are independent actions.',
  },
  checkbox: {
    description:
      'Lets the user select one or more independent options. Can also represent an indeterminate state when a parent selection is partially applied.',
    aliases: ['Multi-select option', 'Check input'],
    seeAlso: 'Use Radio Group when only one option can be selected at a time. Use Switch for binary on/off settings.',
  },
  'radio-group': {
    description:
      'Presents a set of mutually exclusive options. Selecting one automatically deselects any previously selected option.',
    aliases: ['Radio buttons', 'Single-select options'],
    seeAlso: 'Use Checkbox when multiple options can be selected simultaneously. Use Select or Autocomplete when space is limited.',
  },
  rating: {
    description:
      'Allows the user to express a value on a scale (typically 1–5 stars). Supports read-only display and half-star precision.',
    aliases: ['Star rating', 'Score input'],
  },
  select: {
    description:
      'A dropdown input for choosing one option from a fixed list. Best for short lists where all options can be read at a glance.',
    aliases: ['Dropdown', 'Dropdown menu', 'Listbox'],
    seeAlso: 'For long lists or when the user might type, use Autocomplete. Not to be confused with Menu, which triggers actions rather than selecting a value.',
  },
  slider: {
    description:
      'Lets the user select a numeric value or range by dragging a handle along a track. Good for settings like volume, price range, or opacity.',
    aliases: ['Range input', 'Track input', 'Scrubber'],
  },
  switch: {
    description:
      'A binary toggle for enabling or disabling a single setting. The change takes effect immediately without a separate confirm step.',
    aliases: ['Toggle', 'On/off toggle'],
    seeAlso: 'Use Checkbox when the change is part of a form that requires submission. Use Toggle Button Group for mode selection with more than two states.',
  },
  'text-field': {
    description:
      'A single- or multi-line input for free-form text entry. Supports labels, helper text, error states, and start/end adornments.',
    aliases: ['Input', 'Text input', 'Form field', 'Textarea (multi-line)'],
  },
  'toggle-button-group': {
    description:
      'A set of buttons where selecting one highlights it and deselects the others. Used for mutually exclusive view or mode selection (e.g. List / Grid / Kanban).',
    aliases: ['Segmented control', 'Radio tabs', 'Mode switcher'],
    seeAlso: 'Not to be confused with Button Group (independent actions) or Radio Group (form-bound single selection). Toggle Button Group is for UI state, not form values.',
  },

  // ── Data Display ─────────────────────────────────────────────────────────
  avatar: {
    description:
      'Displays a user or entity identity — typically a photo, initials, or icon. Often used in comments, tables, participant lists, and navigation headers.',
    aliases: ['Profile picture', 'User icon', 'Initials'],
  },
  badge: {
    description:
      'A small indicator overlaid on another element to show a count or status — unread messages, notifications, or active filters.',
    aliases: ['Notification dot', 'Count bubble', 'Indicator'],
    seeAlso: 'Chip shows a label inline in content. Badge overlays a count on top of an existing element like an icon or avatar.',
  },
  chip: {
    description:
      'A compact label used to represent attributes, applied filters, tags, or selections. Can be static, deletable, or clickable.',
    aliases: ['Tag', 'Label', 'Pill', 'Filter tag'],
    seeAlso: 'Badge overlays a count on a UI element. Chip appears inline in content as a standalone label.',
  },
  divider: {
    description:
      'A thin line that visually separates content into distinct sections. Can be horizontal or vertical, and optionally include a label.',
    aliases: ['Separator', 'Rule', 'HR'],
  },
  list: {
    description:
      'Displays a vertical collection of items — navigation links, settings rows, or data entries. Supports icons, secondary text, and nested groups.',
    aliases: ['List view', 'Nav list', 'Menu list'],
    seeAlso: 'Tree shows hierarchical data with expandable nodes. Use List for flat or grouped content without deep nesting.',
  },
  tooltip: {
    description:
      'Shows a short text label when the user hovers over or focuses an element. Used to clarify icon buttons, truncated text, or disabled controls.',
    aliases: ['Hint', 'Hover text', 'Title attribute'],
    seeAlso: 'Popover is richer — it can hold interactive content. Tooltip is text-only and non-interactive.',
  },
  tree: {
    description:
      'Renders hierarchical data as a collapsible/expandable node tree. Used for folder structures, org charts, and nested categories.',
    aliases: ['Tree view', 'File tree', 'Folder tree'],
    seeAlso: 'Left Drawer Tree is a variant of Tree styled for use in a navigation drawer. List handles flat or shallow grouped content without the nesting.',
  },
  'left-drawer-tree': {
    description:
      'A Tree component styled for use inside a side navigation drawer. Each node can be expanded to reveal child items, and the selected item is highlighted.',
    aliases: ['Side nav tree', 'Drawer nav', 'Sidebar tree'],
    seeAlso: 'Tree is the general-purpose version. Left Drawer Tree is opinionated for navigation drawer contexts.',
  },

  // ── Feedback ─────────────────────────────────────────────────────────────
  alert: {
    description:
      'A persistent inline message that communicates status — success, warning, error, or informational. Appears inline in the page, not as an overlay.',
    aliases: ['Banner', 'Inline notification', 'Status message'],
    seeAlso: 'Snackbar is a transient overlay for brief confirmations. Alert is permanent and inline.',
  },
  backdrop: {
    description:
      'A semi-transparent overlay that covers the page to indicate a loading state or to block interaction while a process completes.',
    aliases: ['Loading overlay', 'Blocking overlay', 'Screen dimmer'],
    seeAlso: 'Dialog uses a Backdrop behind it automatically. Use a standalone Backdrop for full-page loading states without a dialog.',
  },
  dialog: {
    description:
      'A modal panel that overlays the page to focus the user on a task, confirmation, or detailed form without navigating away.',
    aliases: ['Modal', 'Overlay panel', 'Lightbox'],
    seeAlso: 'Popover is non-modal and anchored to a trigger element. Dialog always blocks background interaction.',
  },
  'empty-state': {
    description:
      'A placeholder shown when a view has no content to display — no results, no data, or a first-use onboarding prompt.',
    aliases: ['Zero state', 'Blank slate', 'No results'],
  },
  progress: {
    description:
      'Communicates that work is underway. Can be a determinate bar (known duration) or an indeterminate spinner/bar (unknown duration).',
    aliases: ['Loading indicator', 'Spinner', 'Progress bar', 'Loader'],
    seeAlso: 'Skeleton shows a content-shaped placeholder while data loads. Spinner/Progress is used when no layout preview is needed.',
  },
  skeleton: {
    description:
      'A low-fidelity placeholder that mimics the shape of content while it loads — reducing perceived wait time by showing structure before data arrives.',
    aliases: ['Shimmer', 'Ghost element', 'Content placeholder'],
    seeAlso: 'Progress (spinner/bar) is used when no layout preview is possible. Skeleton is preferred when the content shape is known.',
  },
  snackbar: {
    description:
      'A brief, transient notification that appears at the edge of the screen to confirm an action or surface a non-critical message. Dismisses automatically.',
    aliases: ['Toast', 'Notification', 'Flash message'],
    seeAlso: 'Alert is persistent and inline. Snackbar is temporary and overlaid — it disappears on its own.',
  },

  // ── Surfaces ─────────────────────────────────────────────────────────────
  accordion: {
    description:
      'A vertically stacked set of sections that can each be expanded or collapsed to reveal content. Keeps pages compact when not all content needs to be visible at once.',
    aliases: ['Collapsible section', 'Expansion panel', 'Disclosure widget'],
  },
  paper: {
    description:
      'A generic elevated container that provides a raised surface for grouping related content. The foundation for cards, panels, and other contained layouts.',
    aliases: ['Card', 'Panel', 'Surface', 'Container'],
  },
  popover: {
    description:
      'A floating container anchored to a trigger element that can hold interactive content — forms, lists, rich detail. Non-modal: background content remains accessible.',
    aliases: ['Flyout', 'Floating panel', 'Dropdown panel'],
    seeAlso: 'Dialog is modal and blocks the background. Tooltip is non-interactive text-only. Popover is the middle ground: anchored, non-modal, and interactive.',
  },

  // ── Navigation ───────────────────────────────────────────────────────────
  breadcrumbs: {
    description:
      'A horizontal trail of links showing the user\'s current location within a hierarchy. Lets them jump directly to any ancestor level.',
    aliases: ['Location trail', 'Nav path', 'Hierarchical nav'],
  },
  link: {
    description:
      'An inline text element that navigates to another page or location when clicked. Distinct from Button, which triggers actions rather than navigation.',
    aliases: ['Anchor', 'Hyperlink', 'Text link'],
    seeAlso: 'Button is for actions (submit, open dialog). Link is for navigation. Avoid using a Button styled as a link or vice versa.',
  },
  menu: {
    description:
      'A contextual list of actions that appears when triggered by a button or right-click. Each item performs an operation, not a selection.',
    aliases: ['Context menu', 'Action menu', 'Dropdown actions', 'Kebab menu'],
    seeAlso: 'Select is a form input that chooses a value. Menu triggers actions. Don\'t use Menu as a value picker.',
  },
  pagination: {
    description:
      'Controls for navigating between pages of a dataset. Shows page numbers and prev/next buttons to help users orient within a large result set.',
    aliases: ['Page controls', 'Pager'],
    seeAlso: 'Use infinite scroll or a "Load more" button as alternatives when discrete page navigation would break the flow.',
  },
  stepper: {
    description:
      'Guides the user through a multi-step process by showing each step, its status (completed, active, upcoming), and navigation between them.',
    aliases: ['Wizard', 'Progress steps', 'Multi-step form', 'Workflow progress'],
  },
  tabs: {
    description:
      'Organizes content into separate views within the same page context. Selecting a tab swaps the visible content without navigating away.',
    aliases: ['Tab bar', 'Tab group', 'Tab navigation'],
    seeAlso: 'Stepper implies a linear sequence with order. Tabs are non-sequential — any tab can be selected in any order.',
  },

  // ── Date & Time ──────────────────────────────────────────────────────────
  'date-picker': {
    description:
      'An input that lets the user select a single calendar date via a popover calendar or by typing. Validates the format automatically.',
    aliases: ['Calendar input', 'Date input', 'Calendar picker'],
    seeAlso: 'Date Range Picker is for selecting a start and end date. Time Picker is for selecting a time of day.',
  },
  'time-picker': {
    description:
      'An input for selecting a time of day, with support for 12h and 24h formats. Pairs with Date Picker when both date and time are needed.',
    aliases: ['Time input', 'Clock input'],
    seeAlso: 'Use Date Picker for date-only selection. Combine Date Picker + Time Picker for full datetime entry.',
  },
  'date-range-picker': {
    description:
      'A paired input for selecting a start date and end date — commonly used for filtering by time period, booking windows, or report ranges.',
    aliases: ['Date range input', 'From / To dates', 'Period picker'],
    seeAlso: 'Date Picker is for a single date. Date Range Picker manages two linked date fields together.',
  },
};

export default descriptions;
