# Published benchmark results

The canonical benchmark sources, harness, measurements and release history live in the Cobralyth repository under `benchmarks/`. This website receives validated, schema-versioned publication outputs in `assets/benchmarks/` by a separate import/copy step.

Do not treat `local-measurements.json` as a complete published cross-language comparison: it is retained as a local historical receipt. The active campaign is stored in `latest/campaign.json`, and source publication files are retained in `published/`. Never invent missing toolchain results.

Import from the site root: `python3 tools/import_benchmarks.py /path/to/benchmarks/results --campaign CAMPAIGN_ID`. The explorer separates repeated operations, repeated HTTP configurations and four-second observations.

The importer also generates `assets/js/benchmark-data.js` from the active campaign and historical JSON. Both JSON downloads and the generated script should be committed to the website. To regenerate only the browser data script, run `python3 tools/embed_benchmarks.py`.

Optional operator-supplied hardware settings are stored by exact campaign ID in `campaign-environments.json`. The importer includes only the selected campaign’s entry in `latest/campaign.json` and the generated browser script. Captured machine records remain unchanged. Future campaigns without an entry display captured metadata only.
