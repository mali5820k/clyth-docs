# Why Clyth exists

Clyth lets an application express whether it needs an independent value, a view or a transfer, and lets the compiler verify the resulting lifetime obligations. These distinctions matter in ordinary code. A copy of a collection can be mutated independently. A view can observe a mutation to the original. Transferring an element between owners preserves its identity, and destroying that element ends the usable lifetime of its views.

## From source intent to native operations

Construction, declared consuming parameters and transfer operations establish ownership in source. The compiler checks that every admitted path disposes of its initialized owners, including when a call raises an exception. Trusted resources can associate their native address with the specific release function their provider requires. A missing lifetime proof produces a source diagnostic.

Core IR represents the operations on which Kite performs semantic analysis and optimization. The production compiler uses local expression queues, type specialization and targeted summaries of effects, access and lifetime. For a particular program those facts can eliminate a copy, prove an index is in range or preserve a lookup across operations. An externally visible mutation, custom copy effect or exposed address constrains those decisions. LLVM receives the resulting native operations and produces target code.

## What users can inspect

The x86-64 Linux SDK combines a self-hosted Clyth compiler with native Clyth collections and strings, a musl foundation and mimalloc. Earlier virtual-reference and MECC designs are preserved in the historical documentation. They explain the project's evolution. The production compiler has no dynamic custody fallback or C source frontend.

The source distribution contains the bootstrap, byte-for-byte generation checks, conformance fixtures, allocation-failure tests and package notices. The executable's generated license companion records incorporated third-party components. For example, the JSON implementation is native Clyth code. The yyjson executable used in differential tests is an independent reference.

A benchmark result is meaningful together with its workload, toolchain, release and machine. The compiler repository preserves those records alongside raw measurements and uncertainty. A new application performance claim needs new evidence for that application.

Read the [language guide](docs/language.html), [ownership examples](docs/ownership.html), [compiler map](docs/core-ir.html) and [qualification scope](docs/status.html).
