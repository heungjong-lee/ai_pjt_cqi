# Finance Tracker - Visual UI Guide

## Application Layout

### 1. Header Section
```
┌─────────────────────────────────────────────────────────────────┐
│  [💰]  Finance Tracker                                          │
│       Manage your personal finances with ease                   │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Dashboard Summary Cards (Top Section)
```
┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
│ Total Income      │  │ Total Expenses    │  │ Current Balance   │
│  [+]             │  │  [-]              │  │  [$]              │
│                   │  │                   │  │                   │
│  $3,000.00        │  │  $306.04          │  │  $2,693.96        │
│  (Green card)     │  │  (Red card)       │  │  (Blue card)      │
└───────────────────┘  └───────────────────┘  └───────────────────┘
```

**Colors:**
- Income: Green gradient (from-green-500 to-green-600)
- Expenses: Red gradient (from-red-500 to-red-600)
- Balance: Blue gradient when positive / Orange when negative

### 3. Transaction Form
```
┌────────────────────────────────────────────────────────────────┐
│  Add New Transaction                                           │
│                                                                │
│  Type:  [Expense] [Income]  ← Toggle buttons                  │
│                                                                │
│  Amount ($): [______]          Category: [Dropdown ▼]         │
│                                                                │
│  Date: [YYYY-MM-DD]                                           │
│                                                                │
│  Description: [________________________________]               │
│                                                                │
│  [        Add Transaction        ]  ← Blue button             │
└────────────────────────────────────────────────────────────────┘
```

**Features:**
- Type toggle: Red for Expense, Green for Income
- All inputs have focus states (blue ring)
- Responsive: Stacks on mobile, 2-column grid on desktop

### 4. Charts Section (Side by Side)
```
┌─────────────────────────────┐  ┌─────────────────────────────┐
│ Spending by Category        │  │ Income vs Expenses Over Time│
│                             │  │                             │
│     [Pie Chart]             │  │     [Bar Chart]             │
│   ╱─────────╲              │  │   ┃ ██ ┃ ██ ┃ ██ ┃        │
│  │  Food 16% │             │  │   ┃ ██ ┃ ██ ┃ ██ ┃        │
│  │  Bills 39%│             │  │   ┃ ██ ┃ ██ ┃ ██ ┃        │
│  │  Trans 15%│             │  │   ┗━━━┻━━━┻━━━┛           │
│   ╲─────────╱              │  │   Green=Income Red=Expense  │
│                             │  │                             │
│  Breakdown:                 │  │  Summary:                   │
│  • Food      $50.25         │  │  Total Income:   $3,000.00  │
│  • Bills     $120.00        │  │  Total Expenses:  $306.04   │
│  • Transport $45.80         │  │                             │
└─────────────────────────────┘  └─────────────────────────────┘
```

**Chart Features:**
- **Pie Chart**:
  - Shows percentage labels
  - Color-coded segments
  - Hover tooltips with dollar amounts
  - Detailed list below
  - Only shows expenses

- **Bar Chart**:
  - Last 14 days
  - Green bars for income
  - Red bars for expenses
  - Date labels on X-axis
  - Dollar amounts on Y-axis

### 5. Recent Transactions Preview
```
┌────────────────────────────────────────────────────────────────┐
│  Recent Transactions                    Last 5 transactions    │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ 💰  Monthly Salary              +$3,000.00                │ │
│  │     Salary • Feb 1, 2026        (Green)                   │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ 💸  Grocery shopping            -$50.25                   │ │
│  │     Food • Feb 5, 2026          (Red)                     │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ... (3 more transactions)                                    │
└────────────────────────────────────────────────────────────────┘
```

### 6. Full Transaction List with Filters
```
┌────────────────────────────────────────────────────────────────┐
│  Transactions                                                  │
│                                                                │
│  Filter by Category:                                          │
│  [All] [Food] [Transport] [Entertainment] [Shopping] ...      │
│  ↑ Active filter is blue, others are gray                     │
│                                                                │
│  Filter by Type:          Sort by:                            │
│  [All][Income][Expense]   [Date↓][Amount][Category]          │
│                                                                │
│  Showing 5 of 5 transactions                                  │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ 🍔  Grocery shopping         Food    Feb 5    -$50.25  [🗑]││
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ 📄  Internet bill            Bills   Feb 6   -$120.00  [🗑]││
│  └──────────────────────────────────────────────────────────┘ │
│  ... (more transactions)                                      │
└────────────────────────────────────────────────────────────────┘
```

**Features:**
- Category icons (emoji)
- Category badge
- Formatted dates
- Color-coded amounts (green/red)
- Delete button (trash icon)
- Hover effects on cards

## Color Palette

### Primary Colors
- **Blue (#3b82f6)**: Primary actions, buttons, active states
- **Green (#10b981)**: Income, positive values, success
- **Red (#ef4444)**: Expenses, negative values, danger
- **Gray (#6b7280)**: Neutral elements, borders

### Category Colors
- 🍔 Food: Red (#ef4444)
- 🚗 Transport: Blue (#3b82f6)
- 🎮 Entertainment: Purple (#8b5cf6)
- 🛍️ Shopping: Pink (#ec4899)
- 📄 Bills: Orange (#f59e0b)
- 💰 Salary: Green (#10b981)
- 📌 Other: Gray (#6b7280)

## Responsive Behavior

### Mobile (< 768px)
```
┌─────────────┐
│  Summary 1  │  ← Stacked vertically
├─────────────┤
│  Summary 2  │
├─────────────┤
│  Summary 3  │
├─────────────┤
│   Form      │  ← Single column
├─────────────┤
│  Chart 1    │  ← Stacked vertically
├─────────────┤
│  Chart 2    │
├─────────────┤
│ Transactions│
└─────────────┘
```

### Tablet (768px - 1023px)
```
┌───────────┬───────────┐
│ Summary 1 │ Summary 2 │  ← 2 columns
├───────────┴───────────┤
│      Summary 3        │
├───────────────────────┤
│        Form           │  ← 2 column grid
├──────────┬────────────┤
│ Chart 1  │  Chart 2   │  ← Side by side
├──────────┴────────────┤
│    Transactions       │
└───────────────────────┘
```

### Desktop (≥ 1024px)
```
┌─────────┬─────────┬─────────┐
│Summary 1│Summary 2│Summary 3│  ← 3 columns
├─────────┴─────────┴─────────┤
│          Form               │  ← 2 column grid
├──────────────┬──────────────┤
│   Chart 1    │   Chart 2    │  ← Side by side
├──────────────┴──────────────┤
│       Transactions          │
└─────────────────────────────┘
```

## Interactive States

### Buttons
```
Normal:    [ Button Text ]  Gray background
Hover:     [ Button Text ]  Darker gray, slight scale
Active:    [ Button Text ]  Blue background, white text
Disabled:  [ Button Text ]  Light gray, not clickable
```

### Form Inputs
```
Normal:    [__________]  Gray border
Focus:     [__________]  Blue ring, blue border
Error:     [__________]  Red border
Filled:    [Hello____]  Black text
```

### Transaction Cards
```
Normal:    [ Transaction ]  White bg, gray border
Hover:     [ Transaction ]  Shadow appears
Delete:    [ Transaction ]  Delete button turns red on hover
```

### Filter/Sort Buttons
```
Inactive:  [ Option ]  Gray background
Active:    [ Option ]  Blue background, white text
Hover:     [ Option ]  Darker background
```

## Empty States

### No Transactions
```
┌────────────────────────────┐
│                            │
│      No transactions       │
│         found              │
│                            │
│  Try adjusting your        │
│  filters or add a new      │
│  transaction               │
│                            │
└────────────────────────────┘
```

### No Chart Data
```
┌────────────────────────────┐
│  Spending by Category      │
│                            │
│   No expense data          │
│   available                │
│                            │
│   Add some expenses        │
│   to see the breakdown     │
│                            │
└────────────────────────────┘
```

## Footer
```
┌─────────────────────────────────────────────────────────────────┐
│  Finance Tracker © 2026 • Built with Next.js and Tailwind CSS  │
└─────────────────────────────────────────────────────────────────┘
```

## Typography Scale

```
Hero Title (h1):    3xl (30px)  font-bold   Header
Section Title (h2): xl (20px)   font-bold   Component headers
Subsection (h3):    sm (14px)   font-semibold  Sub-headers
Body Text:          base (16px) font-normal   General text
Small Text:         sm (14px)   font-normal   Metadata
Tiny Text:          xs (12px)   font-normal   Labels
```

## Spacing System (Tailwind)

```
Gaps between cards:     6 (1.5rem / 24px)
Card padding:           6 (1.5rem / 24px)
Form field spacing:     4 (1rem / 16px)
Section margins:        8 (2rem / 32px)
Button padding:         3-4 (0.75-1rem)
```

## Shadow System

```
Cards:         shadow-md (Medium shadow)
Hover:         shadow-lg (Large shadow)
Summary Cards: shadow-lg (Always large)
Forms:         shadow-md (Medium shadow)
```

## Border Radius

```
Cards:         rounded-lg (0.5rem / 8px)
Buttons:       rounded-lg (0.5rem / 8px)
Inputs:        rounded-lg (0.5rem / 8px)
Badges:        rounded-full (9999px / circular)
Icons:         rounded-full (9999px / circular)
```

## Animations & Transitions

```
Button Hover:   transform hover:scale-105
Card Hover:     transition-shadow
Loading:        animate-spin (spinner)
Page Load:      Smooth fade-in (Next.js)
```

## Accessibility Features

- ✅ Semantic HTML (header, main, footer)
- ✅ ARIA labels on icon buttons
- ✅ Focus states on all interactive elements
- ✅ Color contrast meets WCAG AA
- ✅ Keyboard navigation support
- ✅ Screen reader friendly labels

## Visual Hierarchy

1. **Header** - Clear app identity
2. **Summary Cards** - Immediate overview (largest, colorful)
3. **Action Form** - Primary user action (prominent placement)
4. **Charts** - Data visualization (equal weight, side-by-side)
5. **Recent Preview** - Quick glance
6. **Full List** - Detailed view with controls

This creates a natural top-to-bottom flow from overview → action → analysis → details.
