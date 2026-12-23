# Liberty County Damage Assessment

Static, responsive gallery for the fictional Week 5 winter-storm exercise.
Every view must remain clearly marked **EXERCISE / SIMULATED INCIDENT**.

## Local data and images

`assets/data.js` is a generated browser asset. The checked-in starter contains
no reports. Keep the master workbook, CSV exports, roster, incoming source
photographs, build scripts, and diagnostic reports outside this repository.

The local PowerShell workbook builder reads only the `Damage Reports`
worksheet, validates it, and creates a reviewable site bundle outside this
repository. Review its local processing report and preview the generated site,
then use the separate installer to copy the approved site files here. Neither
script commits or publishes.

The builder reuses the `publish-staging` folder and clears its contents at the
start of each run. Keep anything needed from an earlier build elsewhere.

Pre-existing files in `images/` were left untouched and are not referenced by
the new page. Review them deliberately before any future publication.

The page uses relative asset paths and can be previewed from a local static
server. No server-side runtime, map, or external service is required.

For the step-by-step local report-update workflow, see
[ADDING_REPORTS.md](./ADDING_REPORTS.md).