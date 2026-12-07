# Clyth V1.0.0 documentation

This repository contains the language documentation, specification sources, historical editions and developer guides. Start at [the documentation index](docs/index.html) or open [the current specification](specifications/current/). The site is static and can be served from its root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in a browser. The production compiler and the language packages build independently of this site.

## Documentation structure

The website articles and navigation live in `assets/js/pages.js`. The individual HTML files under `docs/` preserve direct entry points and redirect to the corresponding article. Start with Getting Started, then follow the Language guide before moving into libraries, compiler internals and tooling. Historical designs are kept separate from the current language contract.

## Import benchmark results

The release explorer is populated from the benchmark output directory, rather than from numbers embedded in the website. Select the exact campaign printed by the runner:

```sh
python3 tools/import_benchmarks.py /path/to/Cobralyth/benchmarks/results \
    --campaign suite-20261207T053010576724Z
```

Use a new campaign ID when importing a later run. The importer checks campaign completion, selects its run IDs, reads the operation records and application portfolios, and retains the original publication evidence. The importer also regenerates `assets/js/benchmark-data.js` for direct browser rendering. Reload `#/docs/benchmarking` to explore the updated data; no front-end rebuild is required. Historical receipts do not fill missing cells in the selected campaign. Serve the site over HTTP (rather than opening `index.html` directly).

The [V1.0.0 presentation](assets/presentation/Clyth-V1.0.0.pdf) and its [editable PowerPoint source](assets/presentation/Clyth-V1.0.0.pptx) are frozen release snapshots. The optional `tools/build_release_presentation.py --output /path/to/draft` generates the original 13-slide draft and charts from the revision-7 campaign; it does not reproduce the edited 11-slide release deck. Use the editable PowerPoint for subsequent presentation revisions. A later benchmark import updates the explorer, not the frozen release slides.

## Verify the technical documentation

For an editorial change, first check routes, links and the shell/JSON listings without requiring an installed SDK:

```sh
python3 tools/check_articles.py --static-only --out .build/docs/static
```

To requalify the native examples, use the installed production SDK and an adjacent checkout of the matching compiler sources. Run from this repository root.

```sh
mkdir -p .build/docs
python3 tools/compiler_map.py --compiler-root ../Cobralyth --check
python3 tools/check_articles.py --compiler "$(command -v clythc)" --out .build/docs/articles
python3 tools/check_spec_examples.py --compiler "$(command -v clythc)" --out .build/docs/spec.json
```

The optional HTTP service example requires its locked package closure and a compatible HTTP client. Follow its documented manual launch and shutdown steps. The stored qualification receipts under `tools/qualification/` retain their original compiler identities; they are not automatically refreshed by prose edits.

## Licensing & Implementation Provenance

| File | Description |
|---|---|
| [LICENSE](LICENSE) | MIT license covering original Clyth contributions, adaptations, and modifications. |
| [UPSTREAM_PROVENANCE.md](UPSTREAM_PROVENANCE.md) | Technical provenance, pinned upstream commits, original authors, applicable licenses, adapted components, and Clyth-specific modifications. |
| [ExternalLicenses.json](ExternalLicenses.json) | Canonical machine-readable external licensing records, including applicable license texts and copyright notices. |
| [ExternalLicenses.md](ExternalLicenses.md) | Generated human-readable representation of the external licensing records. |

Documentation prose remains under [Creative Commons Attribution 4.0](LICENSE.md). Original code examples use MIT unless specified otherwise. Preserve [NOTICE.md](NOTICE.md) and all applicable third-party terms and copyright notices. Run `python3 scripts/render-licenses.py --check` to verify the local inventory.
