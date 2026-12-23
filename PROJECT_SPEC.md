# Liberty County Winter Storm Exercise: Damage Assessment Gallery

**Project specification | Version 1.0 | 22 December 2026**  
**Status:** Requirements baseline for implementation in VS Code. No implementation is implied by this document.

## 1. Purpose and scope
Build a publicly accessible, static GitHub Pages website presenting fictional Liberty County winter-storm damage assessments submitted by amateur-radio operators during Week 5 of a six-week Winlink exercise. The site must unmistakably identify all content as **EXERCISE / SIMULATED**. This is a gallery and report viewer, not an intake form or live incident-management system.

The operator's **callsign is the only operator-identifying information permitted on the public page**. Do not publish names, email addresses, home/work locations, contact details, or facility assignments as operator details. A facility lookup may be used privately for processing, but is not displayed.

## 2. Technology and deployment constraints
- Development environment: Windows, VS Code, Excel, PowerShell, HTML, CSS and vanilla JavaScript.
- Hosting: existing public GitHub Pages site. The existing skeleton `index.html` may be replaced entirely.
- Published structure: one `index.html`, one `images/` directory, and optionally one `assets/` directory. No database or server-side runtime.
- Scripts and working Excel/CSV files remain local and are **not published**.
- Rebuild and republish when new submissions arrive; publication is a deliberate manual step.
- Use relative paths so the site can be published under a GitHub Pages project subpath.

## 3. Input and operator workflow
Reports arrive via Winlink. The organizer manually copies submitted information into a master Excel workbook, then exports the relevant worksheet as CSV for the PowerShell build process.

### 3.1 Master workbook orientation
- **Callsigns across columns**, starting in column B; column A contains field/row labels.
- Callsign is taken from the column heading. No duplicate Callsign field.
- Fixed fields: `MGRS`, `Description`, followed by check-in rows beginning `CheckIn01`.
- Each callsign has at most one photograph and one damage description, but can have any number of check-in sentences.
- `Description` is a single Excel cell supporting multiple paragraphs, blank lines, commas, and quotation marks. Preserve the original wording and paragraph breaks.
- Each check-in sentence occupies its own row in the corresponding callsign column. Read consecutive check-in rows from `CheckIn01` until the **first blank cell in that operator's column**. No interleaving blanks are permitted. No hard-coded maximum of 10 or 20.
- The organizer will maintain the check-in rows consecutively and extend the row labels as needed.
- A separate existing facility-assignment Excel dataset can be imported into a worksheet of the master workbook for lookup. The exact sheet layout and join rules must be confirmed before coding. The lookup is not a public display field.
- Image filename is derived from the callsign, rather than entered in the workbook. The exact accepted source extensions and collision policy must be settled during implementation.
- Export to CSV must preserve quoted multiline cells. The build script must verify parsing and report malformed data before publishing.

### 3.2 Suggested worksheet example
| Field (column A) | KI7ABC (column B) | W7XYZ (column C) |
|---|---|---|
| MGRS | Submitted coordinate | Submitted coordinate |
| Description | Multiline damage report | Multiline damage report |
| CheckIn01 | First sentence | First sentence |
| CheckIn02 | Second sentence | *(blank: stop for W7XYZ)* |
| CheckIn03 | Third sentence | *(blank)* |
| CheckIn04 | *(blank: stop for KI7ABC)* | *(blank)* |

## 4. Gallery eligibility
An operator is included if **a photograph OR a nonempty damage description** exists.

| Photo | Description | Gallery |
|---|---|---|
| Present | Present | Include |
| Present | Missing | Include; show `DESCRIPTION NOT AVAILABLE` |
| Missing | Present | Include; show `PHOTO NOT AVAILABLE` |
| Missing | Missing | Exclude, even if MGRS or check-in sentences exist |

One gallery entry per callsign. Later updates replace or complete that entry, not create a second one.

## 5. Image processing
- Never modify or overwrite source photographs.
- Publish a metadata-stripped display copy that retains the submitted image pixels without recompression, and generate a JPEG thumbnail with a filename derived from the callsign.
- Thumbnail maximum bounding box: **320 x 240 px**. Maintain aspect ratio; do not crop, stretch, or upscale smaller images.
- Correct thumbnail orientation based on source metadata before resizing.
- Strip EXIF and other unnecessary metadata, especially embedded GPS/location information, from display copies and thumbnails; retain only the orientation value needed to display the original correctly. Preserve JPEG ICC profiles and PNG color/transparency/animation chunks.
- Append original file size in KB and original pixel dimensions to the description as its final line when a photo is present.
- End every published description with a `logged at yyyy-MM-dd HH:mm` timestamp. Preserve the timestamp for callsigns already in the current site data; assign the local build time to new callsigns.
- Support portrait and landscape images; detect and report unreadable/unsupported files.
- Source photos are never modified. Published display copies have recognized metadata removed but retain the encoded image pixels; only the non-sensitive orientation value is retained when needed for display. Review the images themselves for sensitive visible content before publication. Published `images/` also contains sanitized thumbnails.
- Missing images use a visible placeholder; a description-only entry remains eligible.

## 6. MGRS handling
- Display the submitted MGRS string **exactly as entered**.
- Validate/convert separately using a tested implementation and the exercise's WGS84/NAD83 guidance; do not silently correct the displayed original.
- Only two displayed validation statuses: **VALID** or **INVALID**. No `OUTSIDE AREA` category.
- For valid coordinates, display derived latitude/longitude with a clearly defined precision policy. For invalid or missing coordinates, display `INVALID` and omit derived coordinates.
- Preserve enough diagnostic information in the local build report to explain conversion failures without exposing it on the site.
- The specific library and acceptance tests, including whitespace, precision, and malformed inputs, are implementation decisions still to verify.

## 7. Public website design
Visual theme: professional fictional **Liberty County Emergency Management | Winter Storm Damage Assessment** portal.

- Large, persistent, highly visible **EXERCISE / SIMULATED INCIDENT** identification, including the page header and report detail view.
- Summary showing number of eligible damage reports.
- Gallery of photo thumbnails (or placeholders), each labeled by callsign only.
- Search/filter **by callsign only**, case-insensitive; no other public search/filter controls required.
- Selecting a gallery item reveals a detailed report with: callsign; enlarged image or placeholder; damage description or placeholder; original MGRS; VALID/INVALID status; latitude/longitude if valid; populated check-in sentences in submitted order.
- If no check-in sentences are present, omit that section.
- Preserve line breaks and paragraphs in narratives; escape all operator-supplied content before inserting into HTML (do not interpret it as HTML).
- Responsive, keyboard-accessible layout for desktop and mobile. Images must have meaningful alternative text; use clear contrast and focus states.
- No operator information beyond callsign is shown. Do not display facility assignments.
- No map is required; coordinates are text only.

## 8. Build and publication process
1. Save new Winlink content into the master Excel workbook, one callsign per column.
2. Place incoming photographs into a **local source image folder** using the agreed callsign naming convention.
3. Export the data worksheet to CSV, keeping the `.xlsx` as the editable master.
4. Run PowerShell to validate callsign columns, field labels, multiline CSV content, image matching, check-in termination, and MGRS coordinates.
5. Generate sanitized resized photos and thumbnails; prepare a browser-readable data asset (for example `assets/data.js`) and the site files.
6. Review a local build report listing included/excluded entries, missing photos/descriptions, coordinate errors, and input/image errors.
7. Preview the site and inspect representative entries, including multiline descriptions and 20+ check-ins.
8. Copy/commit only publishable outputs to the GitHub Pages repository and verify the live page.

**Safety:** The script must not delete or change source media or the master workbook. Generated output should be reproducible, and a failed validation should not silently publish incomplete or misleading results.

## 9. Acceptance tests
- Description-only and photo-only submissions appear; neither-field submissions do not.
- One entry per callsign; case-insensitive callsign matching.
- Description with commas, quotation marks, multiple paragraphs and blank lines survives Excel-to-CSV-to-webpage unchanged in wording and paragraph separation.
- Consecutive 20+ check-in rows display in order; reading stops at first blank per operator without affecting another column.
- Original MGRS text is retained; valid coordinates convert; malformed coordinates show `INVALID`.
- Both portrait and landscape images render without stretching; source images remain unchanged; published images contain no embedded GPS metadata.
- Search returns matching callsigns only.
- Missing-photo/description placeholders behave as specified.
- The word **EXERCISE** is prominent in gallery and report detail views.
- No facility or other operator personal data leaks into visible HTML, generated data assets, image metadata, or public repository.
- Re-running with identical inputs produces the same content; adding a new report updates the published gallery after republishing.

## 10. Items to confirm before implementation
1. Exact worksheet names, field row locations, and facility-lookup layout after examining the existing Excel file.
2. Input photo formats and naming convention, including how to handle duplicates and non-JPEG originals.
3. Which check-in sentences belong in the gallery: Week 5 only or historical exercise weeks, if applicable.
4. Whether a photo's presence alone is determined by a matching local file or by a separate manual confirmation flag (default proposal: matching file).
5. Choice and verification of MGRS conversion library and coordinate display precision.
6. Whether the public website should show a last-updated timestamp (optional; not yet agreed).

## 11. Implementation sequence
1. Inspect master workbook structure and finalize row labels / photo conventions.
2. Create a small synthetic test CSV and representative images for validation only.
3. Build the PowerShell parser and validation report.
4. Add image processing and MGRS conversion.
5. Generate browser data and build the gallery UI in `index.html`.
6. Test locally, review published artifacts for privacy, then publish to GitHub Pages.

**Project principle:** Preserve operators' submitted wording and coordinates; automate repeatable transformations; make exercise status unambiguous; keep the published footprint small and the original source material safe.
