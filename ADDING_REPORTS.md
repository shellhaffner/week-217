# Training guide: updating assessment reports

This guide covers building and reviewing report data for the static gallery.
For report updates, edit the approved Excel workbook; do not edit `index.html`
or hand-edit `assets\data.js`. All exercise content must remain clearly
identified as simulated.

## 1. Update the workbook and prepare photos

1. Update the appropriate Excel workbook. For practice, use
   `Liberty_County_Simulated_Test_Workbook.xlsx`. Use the master workbook only
   for an approved real-data build.
2. Keep the report data on the `Damage Reports` worksheet. The builder reads
   that worksheet only; it does not export `Facility Assignments`.
3. Keep the worksheet structure: `Field` in cell A1, callsigns in the other
   column headings, then rows `MGRS`, `Description`, `CheckIn01`, and
   consecutive check-in rows. Preserve multiline descriptions. A blank
   check-in ends that callsign's check-in list. For zero reports, keep the
   `Field` header and schema rows but leave the callsign columns empty; do not
   add a placeholder callsign.
4. Keep source photos outside the website repository. For practice, use
   `week-217-test-fixtures\source-images`; for an approved real-data build,
   select the corresponding approved source-photo folder. Name images with
   their callsign, such as `N0TEST.jpg`. Supported source formats are `.jpg`,
   `.jpeg`, and `.png`; duplicate matches are an error.
5. Never edit or overwrite source photos. The processor creates a
   metadata-stripped display copy without recompressing its image pixels, plus
   a sanitized JPEG thumbnail. The display copy retains only the orientation
   value needed to render it correctly. Review photos for sensitive visible
   content before publication; the generated description includes the
   submitted file's size and pixel dimensions when a photo is present. Every
   published description ends with `logged at yyyy-MM-dd HH:mm`. The builder
   preserves this timestamp for callsigns already in the current site data
   (`assets\data.js`) and assigns the current local build time to newly added
   callsigns. Install each approved build before starting the next one so the
   next build can read and preserve those published timestamps.

## 2. Build the publishing bundle

Use Windows PowerShell 7.4 or newer with desktop Excel installed. Set the
workbook path deliberately: the example below uses only the simulated test
workbook and fixture photos.

```powershell
$workspace = 'C:\Users\shell\OneDrive\03_Hobbies\Ham_Radio\CARES\W213-218 Cycle\Week217Album'
$builder = Join-Path $workspace 'Build-LibertyCountySite.ps1'
$build = Join-Path $workspace 'publish-staging'

& $builder `
    -WorkbookPath (Join-Path $workspace 'Liberty_County_Simulated_Test_Workbook.xlsx') `
    -SourceImageDirectory (Join-Path $workspace 'week-217-test-fixtures\source-images')
if (-not $?) {
    throw "Build failed. Review the local processing report in $build, if present."
}
```

`Build-LibertyCountySite.ps1` defaults to the fixed `publish-staging` folder.
At the start of each run, it clears that folder's contents, so keep anything
you need from a previous build somewhere else. The builder opens the workbook
read-only with macros disabled, exports only `Damage Reports` to a temporary
CSV, runs the Stage 3/4 validation and media processing, then removes the
temporary CSV and working files. It does not commit or publish anything.

The output folder contains:

```text
publish-staging\
  processing-report.txt
  site\
    index.html
    assets\
      app.js
      data.js
      site.css
    images\
      <metadata-stripped display copies and generated sanitized JPEG thumbnails>
```

Only `site\` is intended for publication. The report stays outside that
folder for local review. The workbook, source-photo folder, and facility
assignments are not copied into the site bundle. Referenced display copies
are generated from source photos with metadata removed, alongside their
generated thumbnails.

## 3. Review the processing report

Open `processing-report.txt`. Continue only when it says `Errors: 0` and ends
with `RESULT: PASS`. Review warnings as well:

- Confirm eligible and excluded counts match the workbook.
- Confirm missing photos or descriptions will show the expected placeholders.
- Check invalid or missing MGRS values and their local diagnostics.
- Confirm the processed-photo and thumbnail counts are expected. Inspect
  photos for sensitive visible content; metadata is removed from published
  display copies.
- Confirm multiline descriptions and check-in counts look right.
- Review all content for privacy and confirm the exercise banner/labels are
  appropriate before publishing.

If the result is blocked or anything is unexpected, correct the inputs and
rerun the builder. Do not copy a blocked or incomplete site into the repository.

## 4. Preview the built site

The builder has already assembled the preview-ready folder. Serve it locally:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory (Join-Path $build 'site')
```

Open <http://127.0.0.1:8000> in a browser. Press Ctrl+C in PowerShell to stop
the server. Alternatively, use VS Code Live Server on the `site` folder.

Check the exercise banner, report count, callsign-only search (including
case-insensitive matching), photo and description placeholders, original MGRS,
valid coordinates, multiline descriptions, and check-in order. Invalid MGRS
must not display coordinates. Check at desktop and mobile widths.

## 5. Install the approved bundle into the repository

After review, run the separate installer from PowerShell 7.4 or newer. It
checks the processing report, validates the bundle contents and image
references, refuses conflicting image files, and copies only the site files
into the Git repository. It does not copy the report, workbook, CSV, roster,
or source photos, and it never commits or pushes.

```powershell
$workspace = 'C:\Users\shell\OneDrive\03_Hobbies\Ham_Radio\CARES\W213-218 Cycle\Week217Album'
$installer = Join-Path $workspace 'Install-LibertyCountySite.ps1'

# Defaults to the publish-staging build and week-217 repository:
& $installer -WhatIf
```

Review the dry-run result, then run the same command without `-WhatIf` to
perform the local copy. Existing files that already match are skipped. A
different existing `assets\data.js` requires the explicit
`-ReplaceExistingData` switch; image conflicts are never overwritten.

Review `git status` and the diff. Stage only the intended site files; do not
blindly stage `PROJECT_SPEC.md` or other unrelated files. Commit and push are
separate, deliberate Git steps.

## Updating the page design

For layout changes, edit `index.html`; for appearance, edit `assets\site.css`;
for gallery behavior, edit `assets\app.js`. Preview those changes using the
same local server. Report updates belong in the workbook and generated
`assets\data.js`, not hard-coded HTML.
