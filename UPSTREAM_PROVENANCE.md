# Implementation provenance

Clyth V1.0.0 technical documentation.

The existing NOTICE.md assigns 2026 Muhammad Ali copyright to the documentation under CC BY 4.0. Example source code and original site tooling are MIT licensed. The original LICENSE.md, NOTICE.md and JavaScript runtimes are preserved.

## react

Unmodified upstream JavaScript UMD build.

License `MIT`. Copyright (c) 2013-present, Facebook, Inc. Meta Platforms, Inc. and affiliates (existing redistribution notice)

Upstream revision: `16.0.0`.

Git commit `5c6ef4044610a2a325780261f41730a33a919f98`.

npm omits gitHead. The release tag v16.0.0 resolves to this commit. The vendored UMD runtime is byte-identical to the npm member.

- `Official npm react-16.0.0.tgz` — SHA-256 `fcfad5a503535de0206f65eae14c34715d211e912744e26860934a746347a069`.

[Revision or distribution evidence](https://api.github.com/repos/facebook/react/commits/v16.0.0)

- Verified the published npm UMD member byte-for-byte against the vendored build. File SHA-256 de59b0d4504aa0350c13775fec9b78859f3eda83dea21d60dded98bb7866d54a.

Files include `assets/vendor/react.production.min.js`.

[Upstream source](https://registry.npmjs.org/react/-/react-16.0.0.tgz)

## react-dom

Unmodified upstream JavaScript UMD build.

License `MIT`. Copyright (c) 2013-present, Facebook, Inc. Meta Platforms, Inc. and affiliates (existing redistribution notice)

Upstream revision: `16.0.1`.

Source archive verified against npm dist integrity and SHA-1; SHA-256 shown here. The vendored UMD runtime equals the official npm member. npm omits gitHead and upstream exposes no v16.0.1 tag; the npm archive is the exact publication pin.

- `Official npm react-dom-16.0.1.tgz` — SHA-256 `c7badc809dd426e9afd83aedcc1ad9900033f949a93f2d080c420b5dba130d06`.

[Revision or distribution evidence](https://registry.npmjs.org/react-dom/16.0.1)

- Verified the published npm UMD member byte-for-byte against the vendored build. File SHA-256 c7a65157caebd9af7e108f1f1eb8b6e2c8fafb141d0f4c2a4d4dfd851c52ec9e.

Files include `assets/vendor/react-dom.production.min.js`.

[Upstream source](https://registry.npmjs.org/react-dom/-/react-dom-16.0.1.tgz)

## object-assign

Vendored Object.assign fallback of the React UMD bundle.

License `MIT`. Sindre Sorhus

Upstream revision: `4.1.1`.

Git commit `a89774b252c91612203876984bbd6addbe3b5a0e`.

Source archive verified against npm dist integrity and SHA-1; SHA-256 shown here. The commit is npm’s published gitHead.

- `Official npm object-assign-4.1.1.tgz` — SHA-256 `782d726a263ba7b26cced612af97b80035516df4b0cd788524e7b2cebc4e29ed`.

[Revision or distribution evidence](https://registry.npmjs.org/object-assign/4.1.1)

- Preserves the complete applicable upstream license.

Files include `assets/vendor/react.production.min.js`.

[Upstream source](https://registry.npmjs.org/object-assign/-/object-assign-4.1.1.tgz)

## fbjs

Upstream utility and invariant code incorporated in the React family UMD builds.

License `MIT`. Facebook, Inc. and contributors

Upstream revision: `0.8.16`.

Git commit `0a02fac537bf5e55fd8cd908af650454523d6b8c`.

Source archive verified against npm dist integrity and SHA-1; SHA-256 shown here. The commit is npm’s published gitHead.

- `Official npm fbjs-0.8.16.tgz` — SHA-256 `97df09234acf6c5e55efa2c3094c919b5249e685a44a378b818e2cf836378b7d`.

[Revision or distribution evidence](https://registry.npmjs.org/fbjs/0.8.16)

- Preserves the complete applicable upstream license.

Files include `assets/vendor/react.production.min.js`, `assets/vendor/react-dom.production.min.js`.

[Upstream source](https://registry.npmjs.org/fbjs/-/fbjs-0.8.16.tgz)

## prop-types

Declared production-build dependency and companion type validation/shims; bundled subset varies between development and minified builds.

License `MIT`. Facebook, Inc. and contributors

Upstream revision: `15.6.0`.

Git commit `155f4cc27ae7e566bb2825edb9f4467ed1d0d2b2`.

Source archive verified against npm dist integrity and SHA-1; SHA-256 shown here. The commit is npm’s published gitHead.

- `Official npm prop-types-15.6.0.tgz` — SHA-256 `06fafd4c008d5766056e8daea70b19277204b60fed4c07194c2155eedf1207c1`.

[Revision or distribution evidence](https://registry.npmjs.org/prop-types/15.6.0)

- Preserves the complete applicable upstream license.

Files include `assets/vendor/react.production.min.js`, `assets/vendor/react-dom.production.min.js`.

[Upstream source](https://registry.npmjs.org/prop-types/-/prop-types-15.6.0.tgz)

## escape-html

Text escaping code adapted inside the pinned React DOM bundle.

License `MIT`. TJ Holowaychuk Andreas Lubbe Tiancheng “Timothy” Gu

Upstream revision: `Adaptation pinned by react-dom@16.0.1; license verified against escape-html@1.0.3`.

Git commit `7ac2ea3977fcac3d4c5be8d2a037812820c65f28`.

Source archive verified against npm dist integrity and SHA-1; SHA-256 shown here. The commit is npm’s published gitHead. This identifies the independently checked escape-html source/license; the precise adaptation in React DOM is pinned by its own npm archive.

- `Official npm escape-html-1.0.3.tgz` — SHA-256 `a101155c3cbdfb1e4f98f2f83c8b5e392db6accfa606df0eba8b87a5762b0366`.

[Revision or distribution evidence](https://registry.npmjs.org/escape-html/1.0.3)

- React DOM explicitly credits the escape-html adaptation in its unminified source. The independent package supplies the original full notice.

Files include `assets/vendor/react-dom.production.min.js`.

[Upstream source](https://registry.npmjs.org/escape-html/-/escape-html-1.0.3.tgz)

## modernizr-custom

Adapted event support feature-detection code in React DOM.

License `MIT`. Modernizr contributors; original embedded attribution identifies the custom build

Upstream revision: `3.0.0pre custom feature detection pinned inside react-dom@16.0.1`.

The shipped React DOM vendor header calls this 3.0.0pre (Custom Build). The separate 3.0.0 npm package reports a9a90192ea11dc0ff916431b40227734af9074b6 for checking its abbreviated notice. No exact Git commit for the incorporated custom code was established.

- `Containing react-dom-16.0.1.tgz` — SHA-256 `c7badc809dd426e9afd83aedcc1ad9900033f949a93f2d080c420b5dba130d06`.

[Revision or distribution evidence](https://registry.npmjs.org/react-dom/-/react-dom-16.0.1.tgz)

- isEventSupported is marked with the Modernizr 3.0.0pre custom-build MIT notice in the published React DOM source. The original abbreviated license from Modernizr is retained.

Files include `assets/vendor/react-dom.production.min.js`.

[Upstream source](https://registry.npmjs.org/react-dom/-/react-dom-16.0.1.tgz)

## latin-modern

Subset font programs embedded in the specification PDFs.

License `LicenseRef-GUST-Font-License`. Bogusław Jackowski and Janusz M. Nowacki on behalf of TeX Users Groups. The embedded Type 1 programs retain Copyright 2003–2009; the family distribution identifies 2003–2021.

Upstream revision: `Embedded Type 1 programs 2.004; Latin Modern family distribution 2.005`.

The embedded PDF programs identify 2.004. The 2.005 CTAN package contains this byte-identical TeX Live Type 1 font. GUST and CTAN provide a versioned distribution; a corresponding Git commit was not established.

- `CTAN Latin Modern family archive lm.zip` — SHA-256 `71c48809cb50fbfe09c8eddaa251398957c7b243acdf69f7f807268f0d42c939`.
- `lm/fonts/type1/public/lm/lmr10.pfb` — SHA-256 `84eb01245abb17c0530ca3909427256d73df8bed2d7243b9f2717ca08c010ac8`.

[Revision or distribution evidence](https://mirrors.mit.edu/CTAN/fonts/lm.zip)

- Each checked PDF contains version 2.004 Latin Modern font programs; the family distribution carries its license, manifest and the referenced LPPL. Original Computer Modern design is by Donald E. Knuth.

Files include `specifications/current/Clyth_V1.0.0_Language_Specification.pdf`, `specifications/historical/2026-09-20-virtual-reference-draft/Clyth_V1.0.0_Virtual_Reference_Draft.pdf`, `specifications/historical/2026-11-21-pre-value-ownership-v1/Clyth_V1.0.0_Language_Specification.pdf`.

[Upstream source](https://www.gust.org.pl/projects/e-foundry/latin-modern)

## Original content and generated pages

LICENSE.md and NOTICE.md govern the formal specification, site articles and their renderings. The root MIT license covers original tooling and examples. Generated JavaScript carrying prose retains the prose license as well. Byte-pinned upstream assets, current PDF and historical specifications keep their original contents.

See [the license index](ExternalLicenses.md) for copyright holders, exact license texts and source references.
