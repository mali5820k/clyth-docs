# Concurrent HTTP and sustained lifecycle measurements

The concurrent sweep uses closed-loop traffic with validated response bodies and six interleaved blocks. Throughput is the median of the block rates. Latency is the median of the block percentiles. The four-worker service has four ports and independent process heaps. [Workloads, affinity, versions and reproduction](../HTTP-APPLICATIONS.md) · [Chart and time-series index](applications/index.json)

## HTTP/1.1 application throughput

The table fixes the connection count at 32. HTTP/1.1 has one outstanding request per connection. HTTP/2 permits eight streams per connection. The complete curves include lower and higher concurrency. The operating point that maximizes request rate may have substantially higher tail latency.

| Implementation | 1 worker req/s | 4 workers req/s | 4 / 1 | 4 workers p99 µs | 4 workers p99.9 µs | 4 workers CPU ns/request | 4 workers sampled peak MiB |
|---|---:|---:|---:|---:|---:|---:|---:|

## HTTP/2 application throughput

The table fixes the connection count at 32. HTTP/1.1 has one outstanding request per connection. HTTP/2 permits eight streams per connection. The complete curves include lower and higher concurrency. The operating point that maximizes request rate may have substantially higher tail latency.

| Implementation | 1 worker req/s | 4 workers req/s | 4 / 1 | 4 workers p99 µs | 4 workers p99.9 µs | 4 workers CPU ns/request | 4 workers sampled peak MiB |
|---|---:|---:|---:|---:|---:|---:|---:|

The POSIX and Rust synchronous controls have one accepted connection per replica. Their supported cells appear in the machine-readable sweep. Peak rates require checking client CPU, connection count and latency together. The historical sequential HTTP/1.1 and single-connection H2O records retain their original identities.

## Sustained collection lifecycle

Rates use completed vector lifecycles or validated HTTP responses. Each duration is a separate fresh process. Memory, CPU and tail latency in the table are from the longest recorded exposure for that row. Each exposure supplies one trial. [Per-second measurements, GC counters and available event data](applications/index.json)

| Lane | 30 s ops/s | 60 s ops/s | 300 s ops/s | CPU ns/op | Median MiB | Ops/s/MiB | p99.99 µs |
|---|---:|---:|---:|---:|---:|---:|---:|
| c | — | — | — | 34,794 | 0.2 | 166,756.5 | 73.7 |
| clyth | — | — | — | 6,293 | 4.3 | 36,891.4 | 12.3 |
| cpp | — | — | — | 10,039 | 4.0 | 24,583.2 | 26.6 |
| csharp | — | — | — | 19,209 | 44.1 | 1,179.5 | 53.2 |
| csharp-aot | — | — | — | 18,832 | 16.4 | 3,234.6 | 45.1 |
| go | — | — | — | 24,394 | 9.9 | 4,120.0 | 98.3 |
| java | — | — | — | 54,305 | 315.3 | 58.4 | — |
| javascript | — | — | — | 89,057 | 97.8 | 114.5 | — |
| rust | — | — | — | 10,630 | 2.2 | 42,867.7 | 15.4 |

GC and allocation observations for the longest run of each managed lane. Allocation is MiB per second. Pause and GC CPU are milliseconds per measured second. Go provides a runtime estimate of GC CPU that can overestimate actual CPU. Java reports CPU for logged GC events at 10 ms resolution. V8 allocation is counted between observed collections. An empty cell means the runtime observer supplied no comparable counter.

| Lane | Exposure | Collections/s | Pause ms/s | GC CPU ms/s | Allocated MiB/s |
|---|---:|---:|---:|---:|---:|
| csharp | 4 s | 541.46 | 10.28 | — | 6,513.19 |
| csharp-aot | 4 s | 552.67 | 10.95 | — | 6,646.51 |
| go | 4 s | 3,704.12 | 14.06 | 123.40 | 10,579.66 |
| java | 4 s | 33.66 | 4.01 | 2.50 | 9,011.65 |
| javascript | 4 s | 259.25 | 72.95 | — | 6,057.64 |

## Sustained HTTP services

Rates use completed vector lifecycles or validated HTTP responses. Each duration is a separate fresh process. Memory, CPU and tail latency in the table are from the longest recorded exposure for that row. Each exposure supplies one trial. [Per-second measurements, GC counters and available event data](applications/index.json)

| Lane | 30 s ops/s | 60 s ops/s | 300 s ops/s | CPU ns/op | Median MiB | Ops/s/MiB | p99.99 µs |
|---|---:|---:|---:|---:|---:|---:|---:|
| c-h2o (HTTP/1.1) | — | — | — | 2,349 | 4.6 | 51,008.9 | 1,081.3 |
| c-h2o (HTTP/2) | — | — | — | 2,097 | 4.6 | 47,952.1 | 2,621.4 |
| clyth-h2o (HTTP/2) | — | — | — | 2,452 | 2.4 | 93,079.9 | 2,621.4 |
| clyth-web-http1 (HTTP/1.1) | — | — | — | 2,685 | 2.4 | 91,315.1 | 1,376.3 |
| cpp-beast (HTTP/1.1) | — | — | — | 3,567 | 4.2 | 48,386.7 | 1,245.2 |
| go-fiber (HTTP/1.1) | — | — | — | 2,689 | 8.0 | 28,390.1 | 1,146.9 |
| go-net-http (HTTP/1.1) | — | — | — | 4,726 | 14.3 | 11,553.1 | 655.4 |
| go-net-http (HTTP/2) | — | — | — | 11,772 | 12.5 | 5,895.8 | 3,407.9 |
| java-netty (HTTP/1.1) | — | — | — | 2,627 | 357.7 | 625.3 | 1,802.2 |
| java-netty (HTTP/2) | — | — | — | 4,736 | 363.2 | 497.0 | 4,849.7 |
| java-spring (HTTP/1.1) | — | — | — | 33,809 | 416.2 | 67.9 | 4,849.7 |
| java-spring (HTTP/2) | — | — | — | 47,624 | 435.3 | 44.9 | — |
| kestrel (HTTP/1.1) | — | — | — | 7,719 | 63.3 | 1,754.0 | 1,605.6 |
| kestrel (HTTP/2) | — | — | — | 7,291 | 75.8 | 1,687.1 | 2,687.0 |
| kestrel-native-aot (HTTP/1.1) | — | — | — | 4,319 | 32.6 | 5,433.4 | 819.2 |
| kestrel-native-aot (HTTP/2) | — | — | — | 4,150 | 44.3 | 4,151.5 | 2,687.0 |
| node-http (HTTP/1.1) | — | — | — | 6,535 | 83.3 | 1,528.3 | 589.8 |
| node-http (HTTP/2) | — | — | — | 12,484 | 128.0 | 600.7 | 8,388.6 |
| rust-hyper (HTTP/1.1) | — | — | — | 2,397 | 4.0 | 60,155.5 | 1,081.3 |
| rust-hyper (HTTP/2) | — | — | — | 3,431 | 4.3 | 45,956.6 | 2,621.4 |

GC and allocation observations for the longest run of each managed lane. Allocation is MiB per second. Pause and GC CPU are milliseconds per measured second. Go provides a runtime estimate of GC CPU that can overestimate actual CPU. Java reports CPU for logged GC events at 10 ms resolution. V8 allocation is counted between observed collections. An empty cell means the runtime observer supplied no comparable counter.

| Lane | Exposure | Collections/s | Pause ms/s | GC CPU ms/s | Allocated MiB/s |
|---|---:|---:|---:|---:|---:|
| go-fiber | 4 s | 0.00 | 0.00 | 0.00 | 0.00 |
| go-net-http (HTTP/2) | 4 s | 85.33 | 0.53 | 21.82 | 236.94 |
| go-net-http (HTTP/1.1) | 4 s | 104.00 | 0.55 | 9.63 | 353.86 |
| java-netty (HTTP/2) | 4 s | 3.33 | 9.45 | 15.00 | 941.12 |
| java-netty (HTTP/1.1) | 4 s | 1.33 | 2.54 | 0.00 | 331.26 |
| java-spring (HTTP/2) | 4 s | 1.67 | 9.51 | 10.00 | 458.67 |
| java-spring (HTTP/1.1) | 4 s | 1.00 | 3.84 | 5.00 | 259.39 |
| kestrel (HTTP/2) | 4 s | 0.33 | 0.51 | — | 1.98 |
| kestrel (HTTP/1.1) | 4 s | 0.00 | 0.00 | — | 0.00 |
| kestrel-native-aot (HTTP/2) | 4 s | 0.33 | 0.16 | — | 5.17 |
| kestrel-native-aot (HTTP/1.1) | 4 s | 0.00 | 0.00 | — | 0.00 |
| node-http (HTTP/2) | 4 s | 82.97 | 102.51 | — | 905.98 |
| node-http (HTTP/1.1) | 4 s | 136.00 | 10.90 | — | 874.09 |

