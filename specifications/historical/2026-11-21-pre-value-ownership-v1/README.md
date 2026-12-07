# Archived normative pointer-ownership specification — November 21, 2026

This is the unmodified Clyth V1.0.0 standard *before* drafting value-oriented ownership. The archival snapshot is preserved verbatim (source and PDF). The existing specification's Chapter 5 defines native `T*`, aliases and explicit `free`; Chapter 6 defines Mesh address stability; Chapter 7 describes Kite and the MECC OG ownership architecture. The current value-oriented redesign has not been implemented or ratified at the point of this archival record.

## Technical and historical motivation

- Alpha-era Clyth explored managed object/reference semantics.
- Later Clyth restored direct native pointers and manual low-level allocation, retaining a more complex lifetime solver for C-like pointer graphs.
- MECC and later LAEC-OG attempted to statically infer ownership, transfer and deterministic cleanup from those graphs; the work exposed complex global analysis and interprocedural reconstruction costs.
- The proposed alternative gives each ordinary managed allocation one owner; makes independent copying, non-owning views and ownership transfer distinct semantic operations; and concentrates unsafe raw-memory operations behind trusted intrinsic contracts.
- This snapshot is a historical record, not a replacement for the current published normative V1.0.0 standard.

The proposal, migration evidence, unresolved decisions, and future specification amendments are documented separately on the website.
