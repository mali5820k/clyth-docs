# Local release measurements, November 8, 2026

The benchmark page loads `assets/benchmarks/local-measurements.json`. It reports completed lanes, failed gates and unavailable lanes separately from the release-qualified `latest/` archive. The JSON contains the workload commands, sample distributions, CPU placement, tool versions and hashes. The paths identify the actual run on the measurement host. Substitute your project and work paths when reproducing it.

## Release kernels

The pinned Clyth compiler built the kernel through its public `clythc build PROJECT` path. A project entry imported the kernel source by relative path, and the kernel imported bundled string, collections, concurrency, file-io, json and hash modules. The C control and yyjson 0.12.0 adapters used the same pinned Zig 0.16.0 Linux/musl toolchain with O2 and LTO off, including the distribution's bundled `strnlen` source repair. The yyjson comparator source is the existing pinned copy under `ecosystem/upstream/yyjson`. Its Clyth adapter uses conservative foreign-call analysis. It measures the foreign provider boundary separately from native Clyth JSON.

The configured kernel matrix passed 109 correctness gates and 1,090 timed samples. This includes the generated 100 MB JSON corpus. Trials used logical CPU 2, one warmup, ten samples and shuffle seed 20261020. `ns/op` comes from each kernel's measured work interval. Program startup and process exit are captured separately by the lab runner. The configured C and Clyth lanes cover the paired primitive, hash and yyjson cases. The remaining configured lanes measure native Clyth behavior.

From the Cobralyth root, set `B` to a dedicated project-local work directory, `CLYTHC` to the verified compiler, `ZIG` to the bundled Zig, and `OG_ARCHIVE` to the pinned threaded Clyth-built runtime archive. Supply the same Zig wrappers and release flags as the reference compiler. The recorded kernel entry imported `./kernel.clyth` and its program manifest selected `src/main.clyth`.

```sh
export TMPDIR="$B/tmp" ZIG_LOCAL_CACHE_DIR="$B/zig-local" ZIG_GLOBAL_CACHE_DIR="$B/zig-global"
export CLYTH_HOME="$PWD" CLYTH_DISTRIBUTION_ROOT="$PWD" CLYTH_ZIG="$ZIG"
export CLYTH_CORE_IR=1 CLYTH_PRODUCTION_LTO=off CLYTH_OWNERSHIP_MODE=og
export CLYTH_OG_RUNTIME_ARCHIVE="$OG_ARCHIVE"
mkdir -p "$TMPDIR" "$ZIG_LOCAL_CACHE_DIR" "$ZIG_GLOBAL_CACHE_DIR" "$B/yyjson"
ln -s "$PWD/ecosystem/upstream/yyjson" "$B/yyjson/upstream"
cp ecosystem/upstream/yyjson/source.json "$B/yyjson/source.json"
"$CLYTH_ZIG_CC" \
  -I third-party/rapidhash benchmarks/lab/native_control.c -o "$B/native-control"
"$CLYTHC" build benchmarks/lab/kernel.clyth --mecc=true -j4 -o "$B/bench-kernel"
python3 benchmarks/lab/prepare.py --compiler "$CLYTHC" --zig "$ZIG" \
  --yyjson "$B/yyjson" --package-version 0.12.0 --out "$B/comparators"
python3 benchmarks/lab/configure.py --build "$B" --comparators "$B/comparators" \
  --corpora "$B/corpora" --config "$B/config.json" --large
# Set cpus=[2], repetitions=10, warmup=1, seed=20261020, report=false,
# memory_limit_bytes=8589934592 and timeout_seconds=60 in config.json.
python3 release/bench.py run "$B/config.json" --output "$B/results"
```

## Plaintext HTTP/2

Clyth H2O and upstream C H2O both passed the same HTTP/2 prior-knowledge correctness sequence. It exercises ordinary requests, header decoding, pending dynamic-table eviction, 16 pipelined streams, repeated connections and graceful shutdown. The audited Clyth correctness server ended with zero live entities, regions and guards. Timing runs disabled audit output.

The comparison used `GET /` with an exact 13-byte body, one server worker, one client connection and 16 in-flight streams per batch. Seven alternating pairs each warmed up with 256 requests and timed 4,096. The server used logical CPU 2 and the Python client used CPU 6. Tail values measure client-observed completion from the batch send. Server CPU per request includes server startup and teardown, divided by warmup plus timed requests. A static file handler supplied the C reference body and a native inline handler supplied the Clyth body. This workload measures the two configured plaintext server implementations.

Both servers used Zig 0.16.0, static x86_64 Linux/musl, O2, debug emission disabled and LTO off. C H2O was built from upstream revision `8c95f0682c3ff573c8ab6451ed3587b82eb15a4d` with OpenSSL 3.5.9 and zlib 1.3.1. The first host-toolchain reference build lacked the OpenSSL ENGINE header. The measured build used project-local copies of these dependencies. CMake disabled MRuby, ccache, DTrace, Brotli, zstd, io_uring, kTLS, fusion and AEGIS.

A separate symbol-bearing profile recorded 6,551 samples with 80 lost. The largest leaf costs were `free` (18.1%), mutex lock/unlock (21.5%) and OG index lookup (8.2%). The Clyth runtime change reserves the token index for explicitly endable guards. Slot guards keep their direct slot and entity links. The paired rerun increased the Clyth median from 20,320 to 22,349 requests/s and reduced server CPU from 49.32 to 44.79 µs/request. The C reference remained near 1.51 µs/request. Both runs are in the JSON, with separate correctness audits, hashes and sample ranges.

The later public Clyth CLI rebuild passed the same HTTP/2 correctness suite and emitted a release server byte-identical to the measured Clyth server.

The next runtime change stores each slot and its guard in one allocation. Twelve matched rounds covered all six orders of the prior Clyth runtime, the new runtime and the same C H2O control. Both Clyth lanes passed the correctness workload with zero live entities, regions and guards. Median throughput rose from 22,280 to 24,156 requests/s, p99 fell from 733.67 to 676.96 µs, and server CPU fell from 44.92 to 41.51 µs/request. The C control measured 365,325 requests/s, 43.31 µs p99 and 1.52 µs CPU/request. The download includes per-trial samples, ranges, binary hashes and separate correctness audits.

```sh
"$CLYTHC" build og/tests/h2/server.clyth --mecc=true -j4 -o "$B/clyth-h2o"
# Build OpenSSL with the same static Zig/musl wrappers and
# Configure linux-x86_64 no-shared no-tests no-apps -O2 -g0.
# Build zlib with ./configure --static and the same wrappers.
# Configure C H2O with those local library roots and a Release CMake build.
cmake --build "$B/upstream-musl" -j4 --target h2o
python3 og/scripts/benchmark_h2o.py --clyth "$B/clyth-h2o" \
  --upstream "$B/upstream-musl/h2o" --work "$B/h2-pairs" \
  --server-cpu 2 --client-cpu 6 --pairs 7 --requests 4096 --warmup 256
# For the three-lane run, build both Clyth servers with the same CLI and
# different runtime archives. Add --clyth-baseline "$B/clyth-h2o-baseline"
# and set --pairs 12.
python3 Clyth_V1_Release_Documentation/benchmark-lab/export_local_measurements.py \
  --lab "$B/results/TIMESTAMP" --h2 "$B/h2-pairs/h2o-pair.json" \
  --h2-baseline "$B/h2-baseline/h2o-pair.json" \
  --compiler "$B/canonical-comparison.json" \
  --compiler-jobs "$B/canonical-job-counts.json" \
  --go-bootstrap "$B/go-bootstrap-gates.json" \
  --out Clyth_V1_Release_Documentation/clyth-docs/assets/benchmarks/local-measurements.json
```

## Canonical compiler

Two matched public `-j4` builds used the same canonical source and the same optimized Clyth runtime archive in the output link. Only the executing compiler's runtime differed. Both started with fresh local and global Zig caches and ran on CPUs 2, 4, 6 and 8. The baseline finished in 133.83 s and the optimized compiler in 105.64 s. Analysis fell from 40.61 to 30.40 s and the lowering/backend window fell from 78.95 to 61.32 s. Link time remained near 9.8 s. Both outputs were byte-identical and all 111 LLVM units, diagnostics and audit counters matched.

The executing compilers were the verified baseline and a relink of its freshly emitted objects with the guard-index change. That relink then rebuilt the compiler through its public CLI and matched its own release executable. Set `CLYTH_PROFILE_PIPELINE=1`, `CLYTH_OG_AUDIT=1` and `CLYTH_KEEP_TEMP=1`. For each lane use fresh Zig cache directories and the same `CLYTH_OG_RUNTIME_ARCHIVE` for the output link. Run `taskset -c 2,4,6,8 /usr/bin/time -v "$CLYTHC" build compiler/clyth/bootstrap-v1/cmd/clyth/main.clyth --mecc=true -j4 -o "$B/clythc"`. The JSON contains the measured commands and phase records.

The latest matched pair used the same canonical CLI source and linked the runtime with combined slot and guard allocations in both output executables. The first build ran on the preserved compiler with separate allocations. The resulting compiler performed the second build. Wall time through exit was 101.93 s and 99.28 s respectively, and peak RSS was 2,226,260 and 2,042,428 KiB. All 114 LLVM units, release executable bytes and shutdown counters matched. The backend reached four overlapping workers. The rebuilt compiler passed the Core self-test and all 42 language cases.

A separate job-count trial used that rebuilt compiler for both runs on CPUs 2, 4, 6, 8, 10, 12, 14 and 16. Use the same command with `-j4` and `-j8`, the same runtime archive, and new Zig caches and output directories for each run. Wall time through exit was 93.03 s and 95.46 s, respectively. Backend peak overlap was four and seven tasks. Both builds matched all 114 LLVM units and the release executable and reported zero live obligations. The analysis and lowering timings are in the job-count JSON.

## Remaining release evidence

The Go OG `-j4` canonical gate fails during ownership analysis. The earliest remaining diagnostic is the backing of the type descriptor read through a buffer in `core_calls.clyth:172`. The `-j8` timing lane is unavailable until the canonical release build links and matches the Clyth reference. The preexisting seed is retained. The generic multi-route and multi-worker web adapter plan was outside the completed kernel and plaintext HTTP/2 runs.
