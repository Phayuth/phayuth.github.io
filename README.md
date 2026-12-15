# Nobbytheme

This site uses plain HTML, CSS, and JavaScript. `nobbytheme.css` is the shared visual theme; it has no package, build, or font dependency.

## Use the theme

Add the shared stylesheet in the page `<head>`:

```html
<!-- Root page -->
<link rel="stylesheet" href="stylesheets/nobbytheme.css">

<!-- Page inside a folder such as tools/ or posts/ -->
<link rel="stylesheet" href="../stylesheets/nobbytheme.css">
```

Content pages need only this link. If a tool has a special layout, add its local stylesheet after the theme so it can define only that page's layout:

```html
<link rel="stylesheet" href="../stylesheets/nobbytheme.css">
<link rel="stylesheet" href="../stylesheets/my-tool.css">
```

All CSS files are in `stylesheets/`. Keep shared colors, type, controls, and surfaces in `stylesheets/nobbytheme.css`. Keep tool-specific CSS for things such as a plot area, canvas sizing, or control-panel arrangement in a separate file in the same folder.

## Change the theme

Edit the variables near the top of `stylesheets/nobbytheme.css`:

| Variable | Used for |
| --- | --- |
| `--nt-green` | Main actions and green accent |
| `--nt-blue` | Links and secondary accent |
| `--nt-nav-bg` | Sidebar background |
| `--nt-nav-hover` | Sidebar link hover background |
| `--nt-nav-ink` | Sidebar link text |
| `--nt-ink` | Main text |
| `--nt-muted` | Secondary text |
| `--nt-line` | Borders and dividers |
| `--nt-paper` | Page and inset backgrounds |
| `--nt-surface` | Cards, panels, and inputs |

Page text and chart/canvas labels use the system sans stack; code and technical values use `--nt-font-mono`. Both stacks use fonts already available on the user's device. External scripts on tool pages are for those tools' functions; they are not part of the theme.
