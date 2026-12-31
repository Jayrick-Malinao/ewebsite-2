# Design notes

## Reference and scope

Laravel's `auth/login.blade.php` uses a two-column, 1,050 px login shell with a brand panel, email/password form, inline errors, password visibility, and a single-column mobile layout. Its admin dashboard has a fixed 288 px sidebar, a greeting and date, five statistics, interactive Chart.js charts, recent records and quick actions. The resident-create view groups labeled fields into sections with required markers and inline errors. The sidebar JavaScript supports Escape and focus restoration; action menus also support keyboard navigation.

The Laravel pages override the `resources/css/app.css` Instrument Sans default with Arial. Their primary, dark green and orange match the requested brand colors. The visual direction replaces Laravel's claymorphism with neumorphism for the login and administrator dashboard pilot; the Laravel layouts and behavior remain the reference. The same sidebar styling applies across authenticated feature pages while preserving their role-specific links. Other page content, including the public landing page, has not been redesigned.

## Tokens

| Purpose | Value |
| --- | --- |
| Background / surface | `#E6EEEA` |
| Primary / hover / pressed / accent | `#168B70` / `#0F6F5A` / `#0C5C4B` / `#E87928` |
| Text / muted / control border | `#1F2D28` / `#40584E` / `#71867D` |
| Danger / warning | `#9C2020` / `#74420D` |
| Font / weights | Arial, Helvetica, sans-serif / 400 and 700 |
| Type scale | 12, 14, 16, 20, 24, 32 px |
| Spacing | 4, 8, 12, 16, 24, 32 px |
| Radius / motion | 16 px cards, 12 px controls / 160 ms; reduced motion respected |
| Raised / inset shadows | Paired light top-left and dark bottom-right shadows defined in `src/styles/neumorphic-pilot.css` |

### Pilot contrast report

| Pair | Ratio | Result |
| --- | --- | --- |
| Body `#1F2D28` on `#E6EEEA` | 12.14:1 | AA normal text |
| Secondary `#40584E` on `#E6EEEA` | 6.53:1 | AA normal text |
| Green text/focus `#0F6F5A` on `#E6EEEA` | 5.17:1 | AA text and 3:1 focus indicator |
| Input/control boundary `#71867D` on `#E6EEEA` | 3.29:1 | 3:1 non-text boundary |
| Black on primary `#168B70` | 4.96:1 | AA normal text |
| White on hover `#0F6F5A` / pressed `#0C5C4B` | 6.10:1 / 7.93:1 | AA normal text |
| Error `#9C2020` / warning `#74420D` on `#E6EEEA` | 6.73:1 / 7.04:1 | AA normal text |
| White on primary `#168B70` | 4.23:1 | Fails AA normal text; not used for the resting primary label |
| Primary `#168B70` / orange `#E87928` on `#E6EEEA` | 3.58:1 / 2.47:1 | Both fail AA normal text; orange also fails a 3:1 standalone graphic boundary |

Primary buttons therefore use black text at rest and white text on the darker hover/pressed colors. Orange is paired with labels rather than used as the sole indicator; dark orange `#A44908` is used for text. The pilot has explicit borders and focus outlines. `prefers-contrast: more` removes soft shadows and strengthens borders, and `prefers-reduced-motion` disables transitions. A browser contrast scan covered visible login text, including a simulated validation error, and a synthetic-data dashboard preview; this is not a certification of every hidden state or the authenticated live dashboard.

## Components and states

- Button: primary, secondary, danger; hover, visible keyboard focus, disabled, busy.
- Input and select: label, required, hint, invalid and inline error, disabled, focus.
- Table: caption or accessible name, sticky headers, controlled horizontal scrolling; loading, empty, error, populated and long text.
- Card and badge: neutral and meaningful status variants; long content wraps.
- Modal: native dialog, accessible label, initial focus, Escape and focus restoration; confirm, cancel and busy states supplied by caller.
- Alert: information, success, warning and error; errors announced to assistive technology.
- Toast: success and error announcements, dismiss button and six-second timeout; available for later integration without changing existing notification behavior.
- Sidebar: existing `DashboardShell`, with active, unavailable, mobile open/closed and keyboard states.
- Page header: existing `DashboardPageHeader`, with role, title, description and tools.

The library is a pilot for login and the administrator dashboard. Feature pages share the updated sidebar but retain their existing content styling. Loading, error and permission behavior must remain explicit rather than showing fabricated records.

## Pilot comparison

- Login: the two-column layout, labels, password visibility, validation and mobile stacking follow the existing pilot. Panels now share a mint-gray surface with raised and inset shadows.
- Administrator dashboard: retains the existing five statistics, chart layout, summaries, recent-record panels and quick actions. Its sidebar uses an inset active item with a green indicator, and charts retain labels in addition to color. The review screenshots use synthetic data and a stand-in header; they do not represent a live authenticated session or actual resident records.
