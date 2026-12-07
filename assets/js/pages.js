window.CLYTH_DOCS = {
  "pages": [
    {
      "slug": "abi",
      "title": "Native ABI and trusted resources",
      "section": "Runtime",
      "summary": "How an application uses an owned native resource through a trusted Clyth API.",
      "html": "<h2 id=\"article-abi-1\" tabindex=\"-1\">The ABI describes bits; the ownership contract describes responsibility</h2><p>Two languages can agree on a function’s argument widths and calling convention without agreeing on who owns the returned memory. A native resource interface must establish both. This is why the public release restricts trusted pointer operations to compiler-owned or qualified adapters instead of treating an ordinary extern declaration as evidence of safe ownership.</p><h2 id=\"article-abi-2\" tabindex=\"-1\">Follow the ownership of a native address</h2><p>The SDK’s <code>NativeCell</code> constructor acquires a native resource and associates its returned address with <code>clyth_release_cell</code>. This relationship lives inside the trusted implementation in <code>stdlib/cell.clyth</code>. Ordinary code owns a <code>NativeCell</code>. It can transfer it to another owner or borrow it, without touching the address.</p><pre data-check=\"run\"><code>int32 main() {\n    NativeCell first = new NativeCell();\n    view&lt;NativeCell&gt; borrowed = first;\n    NativeCell second = first.transfer();\n    view&lt;NativeCell&gt; same = borrowed;\n    second = null;\n    return 0;\n}</code></pre><h2 id=\"article-abi-3\" tabindex=\"-1\">Pair the acquisition and release</h2><p>The intrinsic declares the trusted pointer as <code>int32*</code> and its borrow as <code>view&lt;int32*&gt;</code>. <code>intrinsic_OnFree(memory, clyth_release_cell)</code> records the release contract for the acquired address at compile time. After a successful transfer the destination is responsible for release. If construction fails midway, cleanup covers only initialized owners. Managed Clyth fields have their own automatic cleanup.</p><h2 id=\"article-abi-4\" tabindex=\"-1\">Bind a native facility</h2><p>An external signature supplies argument and result types. The adapter must also establish who owns returned storage, how to release it, whether it is retained and what failure means. The public profile supports specific trusted native operations. A new foreign declaration in ordinary application code cannot authorize pointer access. Use a qualified adapter or separately compiled Clyth module with a compatible interface. Keep opaque native handles in their original allocation domain.</p><h2 id=\"article-abi-5\" tabindex=\"-1\">Follow the NativeCell listing</h2><p>The first name owns the resource. The next name is a view, and the transfer changes the owner to second. Copying the view does not duplicate the resource or its release obligation. Setting second to null ends that owned lifetime. Both views must remain unused afterward. The example returns zero without manually invoking a native release function.</p><h2 id=\"article-abi-6\" tabindex=\"-1\">Design checklist for a native adapter</h2><ul><li>Verify target ABI, sizes, calling convention and alignment.</li><li>Establish whether the input is borrowed, mutable, consumed or retained by the foreign library.</li><li>Pair each owned result with its actual provider-specific release operation.</li><li>Account for partially initialized resources and errors before successful publication.</li><li>Document whether native code can call back, retain an address or operate concurrently. Unknown effects cannot be treated as proof of safety.</li></ul><p>Clyth can link compatible native objects with the supported driver options, but linkage and trusted source access are different capabilities. The linked symbol must exist and the adapter must still obey its contract. A trusted C boundary is not a general source-level permission to use malloc/free or arbitrary pointer arithmetic.</p><p>Continue with <a href=\"#/docs/modules\">Source modules and imports</a>.</p>",
      "keywords": "NativeCell int32* intrinsic_OnFree trusted native ABI musl mimalloc",
      "outline": [
        {
          "id": "article-abi-1",
          "title": "The ABI describes bits; the ownership contract describes responsibility"
        },
        {
          "id": "article-abi-2",
          "title": "Follow the ownership of a native address"
        },
        {
          "id": "article-abi-3",
          "title": "Pair the acquisition and release"
        },
        {
          "id": "article-abi-4",
          "title": "Bind a native facility"
        },
        {
          "id": "article-abi-5",
          "title": "Follow the NativeCell listing"
        },
        {
          "id": "article-abi-6",
          "title": "Design checklist for a native adapter"
        }
      ]
    },
    {
      "slug": "advanced",
      "title": "Language design and extension points",
      "section": "Compiler",
      "summary": "Decisions made during compilation and evidence that permits them.",
      "html": "<p>See <a href=\"#/docs/compiler-overview\">Compiler overview</a> for the current reference.</p>",
      "keywords": "",
      "redirect": "compiler-overview"
    },
    {
      "slug": "architecture",
      "title": "Current architecture",
      "section": "Project",
      "summary": "Follow the seed bootstrap and the production compiler’s application build responsibilities.",
      "html": "<h2 id=\"article-architecture-1\" tabindex=\"-1\">Two different jobs: reproduce the compiler and compile a program</h2><p>A release SDK contains the native Clyth frontend, compiler-owned prelude, native platform and allocator inputs, and the pinned backend toolchain. The compiler is written in Clyth. The Go seed exists to build it from source; it does not participate in ordinary application compilation. These two workflows have different inputs and different reasons to exist.</p><h2 id=\"article-architecture-2\" tabindex=\"-1\">The bootstrap chain</h2><table><thead><tr><th>Generation</th><th>Compiler performing the work</th><th>What is produced</th></tr></thead><tbody><tr><td>Stage 1</td><td>Pinned Go seed</td><td>First native compiler from canonical Clyth sources.</td></tr><tr><td>Stage 2</td><td>Stage 1 native compiler</td><td>Self-hosted build of the same sources.</td></tr><tr><td>Stage 3</td><td>Stage 2 native compiler</td><td>Independent self-rebuild for convergence comparison.</td></tr></tbody></table><p>The release compares the Stage 2 and Stage 3 LLVM and native executable bytes. This is stronger than showing that both can compile a short example, because it exercises the canonical compiler sources and pinned toolchain inputs. See <a href=\"#/docs/bootstrap-versioning\">the bootstrap guide</a> for the reproduction procedure.</p><h2 id=\"article-architecture-3\" tabindex=\"-1\">What happens when an application is built</h2><table><thead><tr><th>Responsibility</th><th>Implementation</th></tr></thead><tbody><tr><td>Input preparation</td><td>The SDK driver selects source units, module dependencies, compiler-owned declarations and native link inputs.</td></tr><tr><td>Language analysis</td><td>The native frontend scans, binds names and types, specializes concrete declarations and prepares layout and result contracts.</td></tr><tr><td>Kite / Core IR</td><td>Typed operations, SSA values, control flow, effects and selected optimization facts guide verification and native lowering.</td></tr><tr><td>LAEC-OG</td><td>Checks creation, copying, views, transfers and cleanup; tracks supported concurrent loans and exceptional paths.</td></tr><tr><td>LLVM / Zig</td><td>The backend optimizes emitted LLVM, produces native objects and performs final linkage.</td></tr><tr><td>Runtime</td><td>Musl provides the C/POSIX boundary, mimalloc supplies the qualified general-purpose allocator, and the native prelude supplies ordinary operations.</td></tr></tbody></table><p>This table explains responsibilities rather than asserting a sequence of separate whole-program passes. The production frontend interleaves typed operation construction, checking, optimization and emission. The older universal memory/ownership graph is part of development history, not the release pipeline.</p><h2 id=\"article-architecture-4\" tabindex=\"-1\">Where packages enter</h2><p>Optional libraries are independent source releases. The package manager resolves and installs their source and notice closure; the compiler reads that local closure, builds required transitive modules and links the resulting objects. The compiler does not fetch missing packages while compiling. Manual local module bindings remain supported. See <a href=\"#/docs/modules\">Modules</a> and <a href=\"#/docs/package-manager\">Package management</a>.</p><h2 id=\"article-architecture-5\" tabindex=\"-1\">What is in the resulting executable?</h2><p>The compiled application contains the native implementation needed by the selected program and its link inputs. The default target uses musl and mimalloc. Compiler proof structures, the Go seed and the package registry are not a runtime interpreter. Native linking may include additional explicitly selected provider objects; external graphics and other foreign interfaces have their own runtime requirements.</p><p>Continue with <a href=\"#/docs/compiler-overview\">the compiler and its optimization contracts</a>.</p>",
      "keywords": "Current architecture From the bootstrap seed to a native application.",
      "outline": [
        {
          "id": "article-architecture-1",
          "title": "Two different jobs: reproduce the compiler and compile a program"
        },
        {
          "id": "article-architecture-2",
          "title": "The bootstrap chain"
        },
        {
          "id": "article-architecture-3",
          "title": "What happens when an application is built"
        },
        {
          "id": "article-architecture-4",
          "title": "Where packages enter"
        },
        {
          "id": "article-architecture-5",
          "title": "What is in the resulting executable?"
        }
      ]
    },
    {
      "slug": "basics",
      "title": "Basics and control flow",
      "section": "Language",
      "summary": "Learn integer expressions, control flow, membership and the difference between a copy, view and transfer.",
      "html": "<h2 id=\"article-basics-1\" tabindex=\"-1\">The entry point and a small integer program</h2><p>A native program begins at <code>int32 main()</code>. Declarations state a type followed by a binding name and, when needed, an initializer. Braces create lexical scopes. Statements execute in order except where control flow selects another path. In the following verification program the return code identifies a failed arithmetic expectation; no console output is required.</p><pre data-check=\"run\"><code>int32 main() {\n    uint8 n = 255;\n    if (n + 1 != 0) { return 1; }\n    int32 a = -17;\n    if (a % 5 != -2) { return 2; }\n    if (cast&lt;int32&gt;(&#x27;\\x41&#x27;) != 65) { return 3; }\n    return 0;\n}</code></pre><p>The first check demonstrates arithmetic at the declared integer width: the result of adding one to the maximum uint8 value wraps to zero. The second verifies the signed remainder rule; the last converts an escaped byte into an integer. If all three checks pass, the process returns zero. The <a href=\"#/docs/types\">type guide</a> explains the overflow and failure rules in more detail.</p><h2 id=\"article-basics-2\" tabindex=\"-1\">Branches, loops and membership</h2><p>Use <code>if</code> and <code>else</code> to choose between blocks, <code>while</code> to repeat while a condition is true, and <code>break</code> or <code>continue</code> to control a loop. The supported foreach form is <code>for (element in source)</code>; the source expression is evaluated once. Membership is a separate use of <code>in</code>, which invokes the receiver’s supported lookup operation.</p><pre data-check=\"run\"><code>struct Primes {\n    bool contains(int32 n) { return n == 2 || n == 3; }\n    Vector&lt;int32&gt; values() { return [2, 3]; }\n}\nint32 main() {\n    Primes primes = new Primes();\n    int32 total = 0;\n    for (n in primes) { total = total + n; }\n    if (!(3 in primes)) { return 1; }\n    return total - 5;\n}</code></pre><p>The record supplies a membership operation and a values projection. The loop receives the two values and computes five. The membership check tests the value three, not an index. Both calls are resolved against the concrete receiver. A missing membership or iteration contract is a compile-time issue, not a dynamic lookup of an arbitrary field.</p><h2 id=\"article-basics-3\" tabindex=\"-1\">Independent storage and shared access</h2><pre data-check=\"run\"><code>int32 main() {\n    vector&lt;int32&gt; original = new vector&lt;int32&gt;();\n    original.push(10);\n    vector&lt;int32&gt; copy = original;\n    copy[0] = 20;\n    view&lt;vector&lt;int32&gt;&gt; observed = original;\n    vector&lt;int32&gt; moved = original.transfer();\n    original = null;\n    observed[0] = 42;\n    if (moved[0] != 42) { return 1; }\n    if (copy[0] != 20) { return 2; }\n    return 0;\n}</code></pre><p>Follow the four names in order. The original vector begins with one value, 10. The existing listing uses the supported lowercase vector spelling; other examples use the documented Vector&lt;T&gt; spelling. Assigning it to copy creates an independent logical Vector; writing 20 into copy does not change original. The view observed refers to the first allocation. Moving the original owner into moved does not retarget the view or create another allocation. Writing through observed reaches the allocation now owned by moved. The two checks at the end prove both properties: moved contains 42, while copy still contains 20.</p><table><thead><tr><th>Binding</th><th>Role after transfer</th><th>Observed element</th></tr></thead><tbody><tr><td>original</td><td>Moved-from; no longer the owner</td><td>Do not read as an initialized owner</td></tr><tr><td>copy</td><td>Independent owner</td><td>20</td></tr><tr><td>observed</td><td>Non-owning access to the transferred object</td><td>42</td></tr><tr><td>moved</td><td>Owner of the original object</td><td>42</td></tr></tbody></table><h2 id=\"article-basics-4\" tabindex=\"-1\">Build and check each example</h2><p>Save one complete listing at a time to <code>example.clyth</code>. Do not put several main functions into the same translation unit.</p><pre data-check=\"shell\"><code>clythc build example.clyth -o example\n./example</code></pre><p>A zero exit status is the expected result. The examples are structured as small self-checking programs so you can change a value or operation and directly observe the difference.</p><p>Coming from C or C++? The <a href=\"#/docs/collections\">collections guide</a> explains fixed-length arrays, construction, indexing and the two equivalent type spellings.</p><p>Continue with <a href=\"#/docs/types\">Types and conversions</a>.</p>",
      "keywords": "Basics Write and execute a small program that copies, borrows and transfers a value.",
      "outline": [
        {
          "id": "article-basics-1",
          "title": "The entry point and a small integer program"
        },
        {
          "id": "article-basics-2",
          "title": "Branches, loops and membership"
        },
        {
          "id": "article-basics-3",
          "title": "Independent storage and shared access"
        },
        {
          "id": "article-basics-4",
          "title": "Build and check each example"
        }
      ]
    },
    {
      "slug": "collections",
      "title": "Collections",
      "section": "Language",
      "summary": "Choose storage by the operations and ownership contract you need.",
      "html": "<h2 id=\"article-collections-1\" tabindex=\"-1\">Which collection expresses the operation you need?</h2><p>Choosing a container is about access patterns and ownership, not just which implementation wins a microbenchmark. A fixed extent has no growth contract. A contiguous scalar sequence favors indexed access. A linked sequence allows insertion at its ends but finding an arbitrary position still requires traversal. A hash table organizes lookup by key rather than by insertion index.</p><table><thead><tr><th>Container</th><th>Use it for</th><th>Important lifetime or cost detail</th></tr></thead><tbody><tr><td>T[]</td><td>Fixed-length arrays</td><td>Length is established at construction and cannot grow.</td></tr><tr><td>array&lt;T&gt;</td><td>Fixed-length arrays (explicit type spelling)</td><td>Same type, storage and ownership rules as T[].</td></tr><tr><td>Vector&lt;T&gt;</td><td>Indexed growable sequences</td><td>Scalar and managed element layouts differ; transfer removes an owner.</td></tr><tr><td>List&lt;T&gt;</td><td>Linked sequence and end operations</td><td>Finding a position costs traversal; no arbitrary native node cursor API in V1.</td></tr><tr><td>Map&lt;K,V&gt;</td><td>Lookup by key</td><td>Equality and hash must agree; a missing value can look like a stored default.</td></tr><tr><td>Set&lt;T&gt;</td><td>Unique membership</td><td>Use contains to check membership; removal has its own cleanup contract.</td></tr></tbody></table><h2 id=\"article-collections-2\" tabindex=\"-1\">Sequences</h2><p>Use a fixed array for a fixed extent, a Vector for indexed growth and a List for linked nodes. Inserting a managed owner transfers it on success. A valid view follows the allocation. Failure before publication leaves a named source responsible for cleanup.</p><h2 id=\"article-collections-array-spelling\" tabindex=\"-1\">Fixed-length arrays for C and C++ programmers</h2><p>Clyth supports fixed-length arrays using either <code>T[]</code> or <code>array&lt;T&gt;</code>. Both spellings denote the same type and follow the same ownership, copying and bounds rules. The length is established when the array is constructed and cannot change afterwards.</p><table><thead><tr><th>Declaration</th><th>Meaning</th></tr></thead><tbody><tr><td><code>array&lt;int32&gt; values = [3, 5];</code></td><td>An array containing two integers.</td></tr><tr><td><code>int32[] values = [3, 5];</code></td><td>Equivalent declaration using brackets on the type.</td></tr><tr><td><code>array&lt;int32&gt; values = new array&lt;int32&gt;(10);</code></td><td>Construct storage for ten elements.</td></tr><tr><td><code>Vector&lt;int32&gt;</code></td><td>Use when the number of elements must grow or shrink.</td></tr></tbody></table><p>In C, <code>int values[10]</code> declares an array whose extent is part of its declared type. Clyth instead establishes the length at construction. Write <code>int32[]</code> or <code>array&lt;int32&gt;</code> for the type and supply the length or initial elements when constructing it. Neither spelling guarantees inline storage or stack allocation. C-style declarations such as <code>int32 values[10]</code> are unsupported; <code>int32[10]</code> is not a Clyth type spelling.</p><p>For example, construct ten integer elements, write the third element (index 2), and read it back. The count does not change when an element is replaced.</p><pre data-check=\"run\"><code>int32 main() {\n    array&lt;int32&gt; values = new array&lt;int32&gt;(10);\n    values[2] = 42;\n    return values[2] - 42;\n}</code></pre><p>The declaration can also begin <code>int32[] values</code>, using the same <code>new array&lt;int32&gt;(10)</code> constructor. Indexing works identically for either spelling. Assigning an owned array to another owned variable creates an independent copy. A view borrows the backing storage, and a transfer moves ownership. The compiler determines storage placement and cleanup; arrays do not implicitly decay into C pointers. See <a href=\"#/docs/ownership\">Ownership, transfer and failure</a>.</p><p>For example, these two declarations use different spellings but the same type. Changing the independent copy does not change the original array.</p><pre data-check=\"run\"><code>int32 main() {\n    int32[] scores = [10, 20, 30];\n    array&lt;int32&gt; copy = scores;\n    copy[0] = 99;\n    if (copy[0] != 99) { return 1; }\n    return scores[0] - 10;\n}</code></pre><h2 id=\"article-collections-3\" tabindex=\"-1\">Associative storage</h2><p>Map and Set use native Clyth grouped storage. Independent copies retain logical enumeration. Compact managed clone construction is selected only for qualifying use patterns. Replacing or erasing the referent can invalidate an existing view.</p><h2 id=\"article-collections-4\" tabindex=\"-1\">Sorting</h2><p>Primitive integer sorting uses eligible radix paths. Stable comparison sorting can sort indirect positions and commit the permutation after comparisons succeed. Ownership of managed elements and exceptional cleanup remain observable contracts.</p><h2 id=\"article-collections-5\" tabindex=\"-1\">Choose an operation</h2><p><code>List&lt;T&gt;</code> links nodes in both directions. Traversal from an end costs time proportional to the distance. <code>Map&lt;K,V&gt;.put</code> installs or replaces a plain value. <code>insert</code> reports whether it inserted. A managed value uses <code>putCopy</code> for independent copying. <code>get</code> returns a value, and snapshot methods return independently owned vectors. Check membership before relying on a hit.</p><pre data-check=\"run\"><code>int32 main() {\n    List&lt;int32&gt; arrivals = new List&lt;int32&gt;();\n    arrivals.append(4);\n    arrivals.prepend(3);\n    Map&lt;int32,int32&gt; counts = new Map&lt;int32,int32&gt;();\n    counts.put(7, arrivals.get(0));\n    counts.put(7, 42);\n    Set&lt;int32&gt; seen = new Set&lt;int32&gt;();\n    seen.add(7);\n    if (!counts.contains_key(7) || !seen.contains(7)) { return 1; }\n    return counts.get(7) - 42;\n}</code></pre><h2 id=\"article-collections-6\" tabindex=\"-1\">Sort a fixed array</h2><p><code>sortInt32</code> takes an explicit concrete sequence type and mutates the elements in place. For a comparison policy on records, <code>stableSortOrder</code> produces positions before <code>applyOrder</code> commits the permutation. A throwing comparator can fail before the original element order changes.</p><pre data-check=\"run\"><code>int32 main() {\n    array&lt;int32&gt; data = [42,-7,3,3];\n    sortInt32&lt;array&lt;int32&gt;&gt;(data);\n    if (data[0] != -7 || data[1] != 3 || data[2] != 3) { return 1; }\n    return data[3] - 42;\n}</code></pre><h2 id=\"article-collections-7\" tabindex=\"-1\">Independent values in a Map</h2><pre data-check=\"run\"><code>int32 main() {\n    Map&lt;string,string&gt; rows = new Map&lt;string,string&gt;();\n    rows.put(&quot;a\\0b&quot;, &quot;old&quot;);\n    rows.put(&quot;a\\0b&quot;, &quot;new&quot;);\n    string detached = rows.get(&quot;a\\0b&quot;);\n    detached[0] = &#x27;N&#x27;;\n    if (rows.size() != 1 || !(&quot;a\\0b&quot; in rows)) { return 1; }\n    if (rows.get(&quot;a\\0b&quot;) != &quot;new&quot;) { return 2; }\n    return 0;\n}</code></pre><p>Both puts address the same counted key, including the zero byte, so the second replaces the first value rather than creating a second entry. Retrieving the value into detached produces independent mutable string state. Changing its first byte cannot change the stored value. The size and membership checks establish the number and identity of entries, while the final lookup confirms copy independence.</p><h2 id=\"article-collections-8\" tabindex=\"-1\">Moving a managed element between collections</h2><pre data-check=\"run\"><code>struct Item { int32 number; }\nint32 main() {\n    Vector&lt;Item&gt; a = new Vector&lt;Item&gt;();\n    Vector&lt;Item&gt; b = new Vector&lt;Item&gt;();\n    Item original = new Item();\n    view&lt;Item&gt; observed = a.push(original);\n    b.push(a.transfer(0));\n    a.clear();\n    observed.number = 7;\n    return b[0].number - 7;\n}</code></pre><p>The removal and insertion are two different operations. After a successful transfer, the element no longer belongs to a. If b’s insertion later fails, the temporary owner is cleaned up; the element is not silently reinserted into a. Keeping a named temporary in an appropriate enclosing scope can make retry behavior explicit. The view observed is valid only while the item remains alive, regardless of which collection owns it.</p><h2 id=\"article-collections-9\" tabindex=\"-1\">Lookup, sorting and traversal are different contracts</h2><p>A Map or Set is unordered: do not use its enumeration order as a persistent sort key. Stable comparison sorting preserves the relative order of elements that compare equal and can prepare the order before committing changes. If the comparison throws, the operation must preserve ownership and its documented failure behavior. The <a href=\"#/docs/hashing\">hashing guide</a> explains key equivalence and custom hash distribution; the <a href=\"#/docs/compiler-overview\">compiler guide</a> explains which lookup and clone optimizations can be selected.</p><p>Continue with <a href=\"#/docs/ownership\">Ownership, transfer and failure</a>.</p>",
      "keywords": "Collections Choose storage by the operations and ownership contract you need. T[] array<T> fixed extent C arrays",
      "outline": [
        {
          "id": "article-collections-1",
          "title": "Which collection expresses the operation you need?"
        },
        {
          "id": "article-collections-2",
          "title": "Sequences"
        },
        {
          "id": "article-collections-array-spelling",
          "title": "Fixed-length arrays for C and C++ programmers"
        },
        {
          "id": "article-collections-3",
          "title": "Associative storage"
        },
        {
          "id": "article-collections-4",
          "title": "Sorting"
        },
        {
          "id": "article-collections-5",
          "title": "Choose an operation"
        },
        {
          "id": "article-collections-6",
          "title": "Sort a fixed array"
        },
        {
          "id": "article-collections-7",
          "title": "Independent values in a Map"
        },
        {
          "id": "article-collections-8",
          "title": "Moving a managed element between collections"
        },
        {
          "id": "article-collections-9",
          "title": "Lookup, sorting and traversal are different contracts"
        }
      ]
    },
    {
      "slug": "compiler-overview",
      "title": "Compiler overview",
      "section": "Compiler",
      "summary": "Understand the proofs that distinguish safe source behavior from optional native optimizations.",
      "html": "<h2 id=\"article-compiler-overview-1\" tabindex=\"-1\">The distinction between correctness and profitability</h2><p>A compiler has to answer two different questions. Is this source operation legal? If it is, can it be implemented with less work while preserving its meaning? Clyth deliberately keeps these questions separate. LAEC-OG cannot admit a dangling view merely because removing a check would make a benchmark faster. Conversely, a failed proof that would allow a redundant copy to be removed does not mean that a correct program must be rejected. It can retain the checked operation.</p><h2 id=\"article-compiler-overview-2\" tabindex=\"-1\">Lifetimes and placement</h2><p>The compiler tracks construction and successful ownership commits. A local descriptor can occupy a frame slot. A transferred value or exposed address can require stable storage. Cleanup includes initialized descendants and applies on both ordinary and exceptional exits.</p><h2 id=\"article-compiler-overview-3\" tabindex=\"-1\">Bounded optimizations</h2><p>Concrete specialization exposes primitive operations. A proven range can remove repeated index checks. Equal-width literal rows may supply constant bytes directly if identity is unobservable. Interprocedural summaries establish selected storage-preserving calls. Mutating, exceptional or opaque effects constrain reuse.</p><h2 id=\"article-compiler-overview-4\" tabindex=\"-1\">Collection paths</h2><p>A proven preserved probe can feed a later operation without hashing again. When clone consumers and traversal demand allow it, Kite can select a locality-aware construction while preserving logical enumeration. Portable vector operations lower to LLVM for the target CPU. Each transformation has independent applicability conditions.</p><h2 id=\"article-compiler-overview-5\" tabindex=\"-1\">Inspect a concrete decision</h2><p>Use <code>clythc check FILE --optimization-remarks --diagnostic-format text</code> for a source witness where a supported optimization applies. Inspect lowered LLVM with <code>clythc emit-llvm FILE -o output.ll</code>. The profile is selective. An unknown alias, an observable user copy or equality hook, an exception edge or a mutation can invalidate a proof. Query reuse also requires the table, key and relevant storage to survive intervening operations.</p><h2 id=\"article-compiler-overview-6\" tabindex=\"-1\">Follow an optimization: two lookups with the same key</h2><p>An application may ask whether a key exists and then read it. A simple implementation could hash and probe twice. If the first lookup found the correct row, and the table, key, equality behavior and row backing remain unchanged, a second probe can be redundant. The compiler can retain the earlier validated result. On the missing branch it must still evaluate any fallback expression exactly where the source requires. A mutating call or an observable custom equality operation may defeat this proof.</p><p>This is an example of an optimization that works across a semantic boundary rather than recognizing the spelling of a benchmark. It benefits ordinary programs that express the same relationship. Use the remarks and generated LLVM commands above to inspect an actual build, rather than assuming every pair of lookups is fused.</p><h2 id=\"article-compiler-overview-7\" tabindex=\"-1\">Allocation and placement are not the same as ownership</h2><p>The copy-and-view examples in the language guide establish observable value independence and backing relationships. A correct compiler may keep a descriptor in a frame, represent scalars in SSA, place a stable object on the heap or remove physical copying when identity is unobservable. These options do not alter who owns cleanup. Native calls, observable constructors, user copy hooks, or exceptional allocation failure can impose additional constraints.</p><h2 id=\"article-compiler-overview-8\" tabindex=\"-1\">A boundary the final compiler deliberately retains</h2><p>ThinLTO was investigated as a backend strategy for cross-module optimization. It improved selected graphics workloads but introduced a secret-dependent branch in private RSA arithmetic. The released SDK retains its qualified ordinary linking strategy. A passing functional test is not by itself enough to establish that an optimization preserves security-sensitive behavior. See <a href=\"#/docs/distribution\">native linking and distribution</a>.</p><p>Continue with <a href=\"#/docs/core-ir\">the implementation source map</a>.</p>",
      "keywords": "Compiler overview Decisions made during compilation and evidence that permits them.",
      "outline": [
        {
          "id": "article-compiler-overview-1",
          "title": "The distinction between correctness and profitability"
        },
        {
          "id": "article-compiler-overview-2",
          "title": "Lifetimes and placement"
        },
        {
          "id": "article-compiler-overview-3",
          "title": "Bounded optimizations"
        },
        {
          "id": "article-compiler-overview-4",
          "title": "Collection paths"
        },
        {
          "id": "article-compiler-overview-5",
          "title": "Inspect a concrete decision"
        },
        {
          "id": "article-compiler-overview-6",
          "title": "Follow an optimization: two lookups with the same key"
        },
        {
          "id": "article-compiler-overview-7",
          "title": "Allocation and placement are not the same as ownership"
        },
        {
          "id": "article-compiler-overview-8",
          "title": "A boundary the final compiler deliberately retains"
        }
      ]
    },
    {
      "slug": "bootstrap-versioning",
      "title": "Bootstrap seed and compiler generations",
      "section": "Compiler",
      "summary": "The Go seed builds the first self-hosted compiler from source.",
      "html": "<h2 id=\"article-bootstrap-versioning-1\" tabindex=\"-1\">Why the Go seed is still in the source distribution</h2><p>A self-hosted compiler creates a reproducibility question: what compiles the first compiler? Clyth answers it with a deliberately limited seed written in Go. The seed supports the source needed to construct the canonical native compiler. It is not a second product compiler, a hidden application fallback or a dependency users must install to run the binary SDK.</p><h2 id=\"article-bootstrap-versioning-2\" tabindex=\"-1\">Dependency direction</h2><p>The minimal Go compiler consumes its pinned bootstrap library and emits LLVM for Stage 1. The canonical Clyth source and compiler-owned prelude drive the next two self-rebuilds. No historical compiler is an input.</p><h2 id=\"article-bootstrap-versioning-3\" tabindex=\"-1\">Generation check</h2><p>The gate compares LLVM and native compiler executables byte for byte and runs positive, negative, fault-injection and relocation tests. Use <code>./build_bootstrapped_binary.sh --verify-source-only</code> to repeat this in an isolated tree. The package pin identifies the whole SDK; the frontend hash identifies the native compiler within it.</p><h2 id=\"article-bootstrap-versioning-4\" tabindex=\"-1\">Inspect the two identities</h2><p><code>clythc --print-identity</code> reports the installed prefix and hashes of the frontend and native objects. <code>clythc --metadata</code> supplies machine-readable compiler information. A packaged application uses its generated native code and linked ABI assets. It can run without installing the Go bootstrap seed.</p><h2 id=\"article-bootstrap-versioning-5\" tabindex=\"-1\">Reproduce from a matching source checkout</h2><pre data-check=\"shell\"><code>./build_bootstrapped_binary.sh --verify-source-only</code></pre><p>Run this from the complete compiler source release with its documented prerequisites. It is a development operation and can take considerably more resources than compiling an application. Compare the resulting qualification receipt with the release’s compiler and SDK identities. A successful build of Stage 1 alone does not establish that the native compiler can compile itself. Stage 2 and Stage 3 are the self-hosted generations whose convergence matters.</p><h2 id=\"article-bootstrap-versioning-6\" tabindex=\"-1\">Why compiler identity and package revision differ</h2><p>A packaging-only update can retain the frontend and standard library byte-for-byte while changing an installer, metadata or included developer tool. A standard-library correction can change the qualified inputs or frontend hash without changing the public language version. Record the exact SDK revision and frontend identity for a benchmark or bug report. A label such as V1.0.0 alone cannot identify every historical build.</p><h2 id=\"article-bootstrap-versioning-7\" tabindex=\"-1\">A practical verification sequence</h2><pre data-check=\"shell\"><code>clythc --metadata\nclythc --print-identity</code></pre><p>Use metadata for scripts that compare toolchain identity and compiler capabilities; use the identity report when locating a selected installed SDK. Compare these values with the release manifest before drawing conclusions from a changed binary. Ordinary users do not need to regenerate the compiler from source to use it.</p><p>Continue with <a href=\"#/docs/distribution\">Distribution and installation</a>.</p>",
      "keywords": "Bootstrap seed and compiler generations The Go seed builds the first self-hosted compiler from source.",
      "outline": [
        {
          "id": "article-bootstrap-versioning-1",
          "title": "Why the Go seed is still in the source distribution"
        },
        {
          "id": "article-bootstrap-versioning-2",
          "title": "Dependency direction"
        },
        {
          "id": "article-bootstrap-versioning-3",
          "title": "Generation check"
        },
        {
          "id": "article-bootstrap-versioning-4",
          "title": "Inspect the two identities"
        },
        {
          "id": "article-bootstrap-versioning-5",
          "title": "Reproduce from a matching source checkout"
        },
        {
          "id": "article-bootstrap-versioning-6",
          "title": "Why compiler identity and package revision differ"
        },
        {
          "id": "article-bootstrap-versioning-7",
          "title": "A practical verification sequence"
        }
      ]
    },
    {
      "slug": "debugging",
      "title": "CDB and native debugging (experimental)",
      "section": "Tooling",
      "summary": "Use CDB to inspect recorded ownership and execution, and the separate GDB-backed native debugging workflow.",
      "html": "<h2 id=\"article-debugging-1\" tabindex=\"-1\">Choose the kind of debugging you need</h2><p>A compiler diagnostic, a recorded semantic observation and a native process stop answer different questions. CDB is experimental in V1.0.0. It provides a recording inspector for Clyth-specific events, together with a GDB-backed native debugging workflow. Start with the mode that supplies the evidence you need; neither mode reconstructs arbitrary unrecorded application state.</p><table><thead><tr><th>Question</th><th>Use</th></tr></thead><tbody><tr><td>Why does this source not compile?</td><td>clythc check with a text diagnostic; read the primary and related locations.</td></tr><tr><td>Why does an object no longer have an owner?</td><td>An instrumented semantic recording with ownership events.</td></tr><tr><td>What is the value of an integer local in a running process?</td><td>A native debug companion and cdb-debug (GDB).</td></tr><tr><td>What happens if an input changes?</td><td>Replay or branch a compatible semantic recorder; compare the recorded prefix.</td></tr></tbody></table><h2 id=\"article-debugging-2\" tabindex=\"-1\">Set up the invoice workshop</h2><p>The installed SDK supplies the workshop sources and recording module. Use an empty directory; the example produces trace files there. If you installed the system package, set SDK to /usr. For a portable install, point SDK at the extracted clyth-1.0.0 directory. Keep that SDK intact so the compiler and debugger can locate their bundled dependencies.</p><pre data-check=\"shell\"><code># For a system-wide installation; change this for the portable SDK.\nSDK=/usr\nexport PATH=&quot;$SDK/bin:$PATH&quot;\nmkdir -p &quot;$HOME/clyth-invoice-workshop&quot;\ncd &quot;$HOME/clyth-invoice-workshop&quot;\ncp -a &quot;$SDK/share/clyth/examples/cdb-workshop/.&quot; .\nclythc build invoice.clyth --module &quot;cdb=$SDK/share/clyth/modules/cdb.cmod&quot; -o invoice\n./invoice ordinary.cdbt 4\ncdb timeline ordinary.cdbt</code></pre><p>The recording contains application-defined events. The invoice constructs an object named draft, borrows it through preview, moves it into a pending queue, transfers it out as paid and finally destroys it. Four items cost 28 and shipping costs 2, producing a recorded total of 30. The routine’s returned observations are deliberately merged into the trace; their order is not a general record of the operating system scheduler.</p><h2 id=\"article-debugging-3\" tabindex=\"-1\">Follow the lifetime of one object</h2><pre data-check=\"shell\"><code>cdb get ordinary.cdbt 13 1 total\ncdb lifetime ordinary.cdbt 14 1\ncdb get ordinary.cdbt 14 1 preview</code></pre><p>The first command selects the recorded total at step 13, thread 1. The lifetime command selects object 1 at step 14. The final command can still describe the history of preview even though its backing has been destroyed. This is a description of the recorded borrow, not permission to dereference a destroyed object in Clyth.</p><table><thead><tr><th>Event</th><th>Owner or observation</th></tr></thead><tbody><tr><td>1</td><td>draft owns object 1.</td></tr><tr><td>2</td><td>preview borrows that object.</td></tr><tr><td>4</td><td>Ownership moves into pending[0].</td></tr><tr><td>12</td><td>Ownership moves to paid.</td></tr><tr><td>13</td><td>The recorded total is 30.</td></tr><tr><td>14</td><td>The owned backing is destroyed.</td></tr></tbody></table><h2 id=\"article-debugging-4\" tabindex=\"-1\">Open the graphical workbench</h2><pre data-check=\"shell\"><code>cdb-desktop --check\ncdb-desktop ordinary.cdbt invoice.clyth 66 --source invoice.clyth \\\n  --recorder ./invoice --output five-from-gui.cdbt</code></pre><figure class=\"cdb-capture\"><img src=\"assets/images/cdb-workbench.png\" alt=\"Actual CDB desktop capture showing a recorded view, source and execution timeline\"><figcaption>CDB desktop: recorded ownership inspection at step 2 of 20.</figcaption></figure><p>The workbench needs an accessible X11 or XWayland display. The source panel identifies the selected observation. Ownership shows the recorded relationship between an owner, view and object. Locals, Stack, Threads and History show the corresponding recorded information. Choose a point on the execution timeline to inspect that event. The original native process is not rewound. Tab and Shift+Tab move focus; Enter or Space activates focused controls.</p><h2 id=\"article-debugging-5\" tabindex=\"-1\">Replay the original input and branch with a new one</h2><pre data-check=\"shell\"><code>./invoice replay.cdbt &#x27;&#x27; ordinary.cdbt\ncdb diff ordinary.cdbt replay.cdbt\ncdb-branch &quot;$SDK/bin/cdb&quot; ./invoice ordinary.cdbt 3 5 five.cdbt\ncdb verify-tape ordinary.cdbt 3 5 five.cdbt\ncdb diff ordinary.cdbt five.cdbt\ncdb get five.cdbt 13 1 total</code></pre><p>Exact replay re-executes the recorder with the saved quantity. Branching changes the input at step 3 from four to five, validates the shared prefix and produces a separate trace whose total is 37. A comparison finding the expected difference exits with status 3. Use unused output filenames so that an earlier recording is not overwritten. Replay depends on compatible instrumentation and captured inputs; external side effects or arbitrary thread scheduling need additional application support.</p><h2 id=\"article-debugging-6\" tabindex=\"-1\">Stop a running native program</h2><p>A stripped optimized executable is not automatically a source debugger. The installed cdb-build-debug tool prepares a separate debug companion for selected executable lines and supported integer locals. It requires Python, compatible LLVM command-line tools, GDB (or gdb.minimal) and permission to trace a child process. Use the native.clyth file from the copied workshop directory.</p><pre data-check=\"shell\"><code>cdb-build-debug native.clyth -o quote-debug \\\n  --line 6 --watch 6:units --watch 6:unitPrice --watch 6:subtotal \\\n  --line 11 --watch 11:units --watch 11:unitPrice --watch 11:shipping \\\n  --line 13 --watch 13:subtotal --watch 13:shipping --watch 13:due \\\n  --line 19 --watch 19:units --watch 19:unitPrice --line 21 --watch 21:due\ncdb-debug ./quote-debug</code></pre><p>At the GDB prompt, run <code>source native.gdb</code> to exercise the workshop’s native session. It stops in a worker, inspects locals and the call stack, and returns to the main thread after join. These are live native observations, unlike the invoice recording. The selected-line and watched-local restrictions are real implementation boundaries; an unselected expression cannot be assumed to have recoverable debug storage.</p><h2 id=\"article-debugging-7\" tabindex=\"-1\">Save native observations for later inspection</h2><pre data-check=\"shell\"><code>cdb-record --cdb &quot;$SDK/bin/cdb&quot; -o quote.cdbt ./quote-debug\ncdb verify quote.cdbt\ncdb timeline quote.cdbt</code></pre><p>The capture records selected native source locations, thread/frame identities and the values available at those stops. Application-specific ownership events and changed-input replay still require semantic instrumentation. An optional further example, <a href=\"https://github.com/mali5820k/clyth-cdb-fingerprint\">cdb_fingerprint</a>, records the input of a SHA-256 computation and replays it after the original file is removed.</p><h2 id=\"article-debugging-8\" tabindex=\"-1\">Report a reproducible debugging issue</h2><p>For semantic inspection, retain the source, recorder identity, trace, selected event and exact commands. For a native capture, retain its debug companion, source map, watched lines, platform and GDB output. For a compiler diagnostic use <a href=\"#/docs/tooling\">the compiler and editor guide</a>. The <a href=\"https://github.com/mali5820k/clyth-cdb\">CDB repository</a> provides the versioned implementation and further reproduction instructions.</p>",
      "keywords": "debugging diagnostics LLVM native source semantic replay",
      "outline": [
        {
          "id": "article-debugging-1",
          "title": "Choose the kind of debugging you need"
        },
        {
          "id": "article-debugging-2",
          "title": "Set up the invoice workshop"
        },
        {
          "id": "article-debugging-3",
          "title": "Follow the lifetime of one object"
        },
        {
          "id": "article-debugging-4",
          "title": "Open the graphical workbench"
        },
        {
          "id": "article-debugging-5",
          "title": "Replay the original input and branch with a new one"
        },
        {
          "id": "article-debugging-6",
          "title": "Stop a running native program"
        },
        {
          "id": "article-debugging-7",
          "title": "Save native observations for later inspection"
        },
        {
          "id": "article-debugging-8",
          "title": "Report a reproducible debugging issue"
        }
      ]
    },
    {
      "slug": "design-principles",
      "title": "Design principles",
      "section": "Project",
      "summary": "Clyth aims to make source-level ownership understandable without making runtime performance pay for compiler-solvable obligations.",
      "html": "<p>See <a href=\"#/docs/why-clyth\">Why Clyth exists</a>.</p>",
      "keywords": "",
      "redirect": "why-clyth"
    },
    {
      "slug": "development-history",
      "title": "Development history",
      "section": "Historical",
      "summary": "From the C++ alpha and Go seed to failed unrestricted ownership inference, the value-ownership redesign, self-hosting and the V1.0.0 release.",
      "html": "<h2 id=\"article-development-history-1\" tabindex=\"-1\">What took nearly five years</h2><p>The project began before AI assistance and later used it extensively for implementation, experimentation, review and qualification under the creator’s direction. Its history is part of the project, not something that needs to be hidden behind the release.</p><p>Clyth did not start with the ownership model, compiler or ecosystem in this release. It grew out of a personal engineering question: could native systems code remain readable while a compiler assumed more responsibility for lifetime management and optimization? Every serious attempt to answer that question exposed another requirement. Some ideas survived in the final language; others were deliberately removed after extensive implementation and testing. This is a retrospective, not a specification of obsolete syntax.</p><h2 id=\"article-development-history-2\" tabindex=\"-1\">The C++ alpha: establish that the language can exist</h2><p>The public V0.5.0 alpha was implemented in C++ using LLVM’s IR construction facilities. It proved the basic route from parsing and typed source to native executable code, along with early structs, generics, native interoperability, collections, I/O and server experiments. At this stage the important question was feasibility, not whether the architecture would survive the scale of a self-hosted compiler. The earlier compiler is preserved in its historical release history, not required as an input to the current repository.</p><h2 id=\"article-development-history-3\" tabindex=\"-1\">A Go seed and a smaller backend boundary</h2><p>The move to Go was a way to accelerate compiler iteration and establish a small seed capable of compiling the canonical Clyth source. It was not a decision to make Clyth a Go runtime or abandon LLVM. The compiler took ownership of its own typed representations and emitted LLVM IR directly, avoiding the need to make the native LLVM construction API the central representation of Clyth semantics. Zig later provided a coherent driver for target compilation, musl and final linkage. The Go compiler’s job became finite: produce the first native compiler, which could then compile itself.</p><h2 id=\"article-development-history-4\" tabindex=\"-1\">Virtual references: why a pointer was once a logical identity</h2><p>A major early goal was allocator compaction without invalidating aliases. A raw address normally changes when an object moves, so an early design used slot and generation identities and a directory mapping those identities to backing storage. Repeated address-of expressions, shadowed locals and recursive activations had to retain distinct and stable identities. C calls needed pinning or temporary address exposure. Every destruction path had to know whether the logical object had moved beyond its original scope.</p><p>That model clarified a difficult distinction: keeping an application-visible address stable is not the same as determining who is responsible for destroying its backing. Allocator research, including Mesh, showed that physical-page reclamation and source-level reference identity could be treated separately. Maintaining a language-wide directory just to permit compaction was no longer an attractive default. The archived virtual-reference specification records the original design rather than presenting it as part of current Clyth.</p><h2 id=\"article-development-history-5\" tabindex=\"-1\">MECC: dynamic estates and the cost of proving them unnecessary</h2><p>The next family of experiments, MECC, used estate-oriented custody and lifetime tracking to organize allocations. The compiler learned to reason about alias effects, generations, escape, exception cleanup and container ownership. But performance work on native libraries revealed a recurring problem: runtime lifetime and borrow machinery, including guards and synchronization, could remain in the hot path after much of the useful ownership information was already available at compile time.</p><p>This was particularly visible in the early native H2O work. The intended target was C-class throughput, but historical native Clyth ports were substantially slower while runtime guard and lock costs remained. The lesson was not that a native port was intrinsically slow. It was that lowering had committed to a representation whose overhead the later optimizer could not reliably erase. The next design had to preserve semantic information long enough to select the ownership implementation before LLVM received ordinary machine-level operations.</p><h2 id=\"article-development-history-6\" tabindex=\"-1\">MECC-OG and the first LAEC-OG experiments</h2><p>The ownership-graph direction returned to the original Entanglement Component idea: one owner, non-owning borrowers, and a cleanup obligation that can move rather than become shared. Kite would reason about these relationships in Core IR and try to erase ownership machinery before native lowering. The final name became LAEC-OG, Lifetime-Aware Entanglement &amp; Cleanup — Ownership Graph. The early static-discovery version still attempted to derive owner identities, aliases, moves and destruction from a broad C-like pointer language.</p><p>Small cases could be solved, and many focused native programs passed allocation and failure-path audits. Scaling to the compiler itself was much harder. Returned aggregates, mutable module state, recursive receiver projections, initialized container prefixes, exceptional paths and worker registries all required related but distinct contracts. Each new proof had to preserve allocation identity and forbid invalid cleanup, even under aliasing or allocation failure. A pass that merely dropped inconvenient obligations would be unsound.</p><h2 id=\"article-development-history-7\" tabindex=\"-1\">The hard optimization boundary: the compiler compiling itself</h2><p>This was the point where the problem stopped looking like an ordinary optimization backlog. Development replays of the canonical compiler reached millions of origin facts and memory queries; several consumed tens of GiB of memory and stopped at recorded time or memory limits. Others completed parts of analysis but still rejected the source before emitting LLVM. Local tests and reductions were useful, but they did not prove self-hosting. Architectural work reduced redundant graphs, retained queues, snapshot storage and repeated queries without discarding proof obligations, yet the unrestricted source model continued to create expensive global reasoning problems.</p><h3>What the development measurements showed</h3><p>These are selected observations from the earlier compiler-development logs, not timings for the released compiler. One closure replay preserved 9,537,373 propagated fact changes across 16 iterations but still stopped during later verification. Another canonical run completed ownership analysis in 431 seconds, peaked at approximately 30.5 GiB and rejected the source before LLVM emission. Later attempts expanded the admitted fixture set, yet some canonical runs reached a 48 GiB validation limit without emitting LLVM.</p><p>By that stage the work had already progressed beyond simplistic explanations such as a slow hash table or insufficient parallelism. The proof obligations were interrelated: initialized ranges, generation identity, mutable receiver state, exceptional outputs, and ownership of nested objects. The measurements demonstrated progress in individual analyses without resolving the larger question of whether the full language surface could be proved efficiently and soundly.</p><p>The critical realization was that compiler optimizations could not substitute for a language contract that clearly distinguished ownership intent. If a call or assignment could be a borrow, a fresh owner, a retained alias or a conditional replacement, the compiler had to reconstruct that distinction from a large graph. There were genuine safety questions to answer, but also large amounts of avoidable ambiguity introduced by the language’s own surface. More clever inference alone was not a sustainable route to a usable release.</p><h2 id=\"article-development-history-8\" tabindex=\"-1\">November 2026: the value-ownership redesign</h2><p>An alternative was exercised around explicit consuming contracts, typed non-owning views, transfers, stable managed backing and deterministic cleanup. Instead of asking the compiler to guess whether ordinary pointer-like expressions owned an object, the source described the relationship directly. Copyable values request independent copies; views explicitly observe existing backing; a transfer deliberately moves the obligation. Native pointer and resource access remain behind trusted compiler-owned interfaces.</p><p>This redesign was introduced through a later amendment to the language standard and is now incorporated into the V1.0.0 standard itself. Ordinary source no longer exposes arbitrary raw owning pointers and manual malloc/free. The final LAEC-OG verifies the declared ownership relationships, construction and commit points, invalidation, exceptional cleanup and supported worker loans. It does not run a general dynamic ownership registry. A required obligation that cannot be established is rejected. This is a real change in the language contract, not simply a renamed version of the earlier solver.</p><table><thead><tr><th>Earlier design question</th><th>What changed in the released language</th></tr></thead><tbody><tr><td>Which of these arbitrary aliases owns the allocation?</td><td>An owning binding or consuming operation establishes the responsibility.</td></tr><tr><td>Can an alias retain backing indefinitely?</td><td>A view is explicitly non-owning and must have live backing.</td></tr><tr><td>Can dynamic ownership machinery be removed later?</td><td>Compile-time verification emits native cleanup directly; no general dynamic fallback.</td></tr><tr><td>Does new require heap allocation?</td><td>Construction creates the logical owner; eligible placement is a compiler decision.</td></tr><tr><td>Can a safety proof be skipped to improve speed?</td><td>Unproved required obligations are diagnosed; optional optimization failures retain checked behavior.</td></tr></tbody></table><h2 id=\"article-development-history-9\" tabindex=\"-1\">From a working architecture to self-hosting</h2><p>Once the source contract was narrowed, the path to a reproducible compiler became tractable. The released frontend is written in Clyth; the Go seed emits Stage 1, Stage 1 builds Stage 2, and Stage 2 builds Stage 3. Comparing the final LLVM and executable bytes verifies convergence. The current compiler’s architecture is intentionally described as it exists: typed operations and source analysis interleave with LLVM emission, rather than a claim that the abandoned universal whole-program graph was successfully promoted.</p><h2 id=\"article-development-history-10\" tabindex=\"-1\">Native libraries and the final performance campaign</h2><p>With self-hosting established, attention returned to practical performance. CC/Verstable-derived native collections evolved through grouped probing adapted from Boost.Unordered, ownership-aware independent copying and compiler-directed storage locality. Work on repeated Map lookups exposed opportunities to preserve validated results across calls. String search, sorting and allocation received separate measurement and attribution. These improvements are visible in the released standard library and the compiler’s selected optimization paths.</p><p>The final benchmark campaign also exposed a regression: the first grouped table used high hash bits for its starting group, clustering custom hashes with zero high bits. Revision 7 mixes user-supplied hashes before selecting the group, recovering the problematic workload while preserving the existing built-in hash paths. A separate cold Vector cost traced to the allocator committing a transparent huge page. The alternatives regressed other workloads, so the release retains the qualified mimalloc settings. The point of documenting these episodes is that the release results reflect investigation and correction, not only selected favorable measurements.</p><p>The final native HTTP/2 matched inline-response measurements reach roughly 430,000 requests per second on the recorded benchmark host, comparable to the native C reference. The same campaign includes workloads Clyth does not lead and unsupported profiles. See <a href=\"#/docs/benchmarking\">the benchmark explorer</a> for configurations and original measurements rather than treating figures from different historical runs as a paired comparison.</p><h2 id=\"article-development-history-11\" tabindex=\"-1\">The compiler becomes a tool</h2><p>The later work used the production compiler to develop CDB, a GUI library, the HTTP framework, clythp, cryptography and serial communication packages. Instead of making every library part of the compiler, the release separates the stable SDK from independently versioned source packages. These components have their own maturity levels; native TLS, selected graphics work and CDB remain experimental. ThinLTO is not enabled by default because the candidate exposed a secret-dependent branch in private-key arithmetic, despite correct mathematical results.</p><h2 id=\"article-development-history-12\" tabindex=\"-1\">What survived the redesigns</h2><p>The history is not a claim that earlier designs were impossible. It is a record of what the project learned: keep storage allocation separate from ownership, state the programmer’s intent clearly, preserve proof obligations, use established engineering when appropriate, and let optimization remove work only when behavior is preserved. The final language is smaller in the places where the earlier designs were too ambiguous, and the implementation can now be evaluated as a usable tool rather than a perpetual architecture experiment.</p><p>Read the <a href=\"#/docs/ownership-redesign-history\">ownership redesign in more detail</a>, the <a href=\"#/docs/core-ir\">current Kite implementation map</a>, or the <a href=\"#/docs/historical-specifications\">archived specifications</a>.</p>",
      "keywords": "history virtual references object directory referenceuseplan zig cc exceptions mecc og ec sockets ownership graph",
      "outline": [
        {
          "id": "article-development-history-1",
          "title": "What took nearly five years"
        },
        {
          "id": "article-development-history-2",
          "title": "The C++ alpha: establish that the language can exist"
        },
        {
          "id": "article-development-history-3",
          "title": "A Go seed and a smaller backend boundary"
        },
        {
          "id": "article-development-history-4",
          "title": "Virtual references: why a pointer was once a logical identity"
        },
        {
          "id": "article-development-history-5",
          "title": "MECC: dynamic estates and the cost of proving them unnecessary"
        },
        {
          "id": "article-development-history-6",
          "title": "MECC-OG and the first LAEC-OG experiments"
        },
        {
          "id": "article-development-history-7",
          "title": "The hard optimization boundary: the compiler compiling itself"
        },
        {
          "id": "article-development-history-8",
          "title": "November 2026: the value-ownership redesign"
        },
        {
          "id": "article-development-history-9",
          "title": "From a working architecture to self-hosting"
        },
        {
          "id": "article-development-history-10",
          "title": "Native libraries and the final performance campaign"
        },
        {
          "id": "article-development-history-11",
          "title": "The compiler becomes a tool"
        },
        {
          "id": "article-development-history-12",
          "title": "What survived the redesigns"
        }
      ]
    },
    {
      "slug": "distribution",
      "title": "Distribution packages and installation",
      "section": "Tooling",
      "summary": "Choose a system-managed installation or run the x86-64 Linux SDK from an extracted directory.",
      "html": "<h2 id=\"article-distribution-1\" tabindex=\"-1\">Choose the binary SDK or source distribution</h2><p>The binary SDK is the normal installation for application developers. The source archive is for inspecting, reproducing and maintaining the compiler. It contains bootstrap inputs and build infrastructure but is not required just to compile a local program. Visit the <a href=\"https://github.com/mali5820k/Cobralyth/releases\">compiler release page</a> and select the matching revision and architecture. The release gates cover Fedora 44, Debian 13 and Ubuntu 24.04 on x86-64 Linux; that does not establish compatibility with every Linux configuration.</p><h2 id=\"article-distribution-2\" tabindex=\"-1\">Verify what you downloaded</h2><p>The release directory contains <code>manifest.json</code> and <code>SHA256SUMS</code> alongside the packages. Check the manifest against the intended published release identity, then verify the artifact bytes. The Linux compiler targets x86-64 musl and uses the qualified mimalloc allocator. Python, the shell and the required host command-line utilities must be available. A static target executable and the build host have different requirements.</p><h2 id=\"article-distribution-3\" tabindex=\"-1\">Portable installation</h2><pre data-check=\"shell\"><code>sha256sum -c SHA256SUMS\ntar -xzf clyth-1.0.0-7-linux-x86_64.tar.gz\n./clyth-1.0.0/bin/clythc --metadata</code></pre><p>Keep the extracted tree together. Its compiler entrypoint locates the bundled native tools relative to the SDK. Put its bin directory on PATH or invoke it directly. To replace a portable installation, extract the new archive to a different directory and update the path after validation. Remove the old directory when no process uses it.</p><h2 id=\"article-distribution-4\" tabindex=\"-1\">System package commands</h2><p>On a compatible Debian-family host, install the local file with <code>sudo apt install ./clyth_1.0.0-7_amd64.deb</code>. Install a newer local file with the same command. Remove with <code>sudo apt remove clyth</code>. For a compatible RPM-based system, use <code>sudo dnf install ./clyth-1.0.0-7.x86_64.rpm</code>, <code>sudo dnf upgrade ./NEWER-FILE.rpm</code> and <code>sudo dnf remove clyth</code>. The package database owns system files. A package format alone does not establish that a specific distribution release was boot-tested.</p><h2 id=\"article-distribution-5\" tabindex=\"-1\">Core SDK contents</h2><p>The binary packages include the compiler, toolchain, standard library, CDB desktop and CLI, LSP, editor bundles and clythp. A private musl display stack and fonts allow the graphical workbench to open offline on an X11 or XWayland display. The compiler and ordinary applications run independently of that display stack. The installed workshop demonstrates source inspection, replay and branching.</p><h2 id=\"article-distribution-6\" tabindex=\"-1\">Native linking and ThinLTO</h2><p>The production SDK builds native module objects and statically links musl and mimalloc. A research backend compiled selected packages to LLVM bitcode for joint optimization at the application link. CPU graphics improved, while warm relinks grew more expensive and one experimental RSA private operation acquired a secret-dependent branch. The release retains ordinary native linking. The source distribution documents the experiment in <code>compiler/distribution/LINKING.md</code>.</p><h2 id=\"article-distribution-7\" tabindex=\"-1\">Official source packages</h2><p>H2O, HTTP, cryptography, experimental TLS, GUI, graphics and serial support have independent versions and release assets. The separately distributed official ecosystem archive supplies an offline mirror. Consult its <code>qualified-packages.json</code> and checksums for the precise release selections. Local sources can also be compiled directly. See <a href=\"#/docs/package-manager\">Source registries, locks and offline installs</a>.</p><h2 id=\"article-distribution-8\" tabindex=\"-1\">Verify an installation</h2><p>Use the release manifest and <code>tests/release/check-distribution.py</code> from the source distribution to verify the installed files, compile a native application, initialize the LSP and resolve a package offline. The source distribution includes the complete prerequisites and packaging commands in <code>compiler/distribution/INSTALL.md</code>.</p><h2 id=\"article-distribution-9\" tabindex=\"-1\">What to check after installation</h2><pre data-check=\"shell\"><code>clythc --metadata\nclythc --print-identity\ncommand -v clythc\ncommand -v clythp</code></pre><p>Then build the example in <a href=\"#/docs/getting-started\">Getting Started</a>. A successful application launch verifies the usable SDK path, not merely that a file was copied. If a portable installation has been moved, invoke the compiler from its new prefix. If two SDKs exist, make sure the shell and editor refer to the intended one. The qualified revision 7 installation tests included upgrades, native application execution and removal.</p><h2 id=\"article-distribution-10\" tabindex=\"-1\">Software release hashes versus documentation</h2><p>Release checksums describe the exact distributed software artifacts and notice objects. They are useful when verifying a download or reconstructing a qualified environment. They do not imply that every later edit to a website must preserve the bytes of its README. Package locks pin the package releases themselves; use the exact named assets rather than automatically generated forge archives.</p><p>Continue with <a href=\"#/docs/package-manager\">Optional package installation</a>.</p>",
      "keywords": "Distribution and audit Install and remove the content-addressed Linux SDK.",
      "outline": [
        {
          "id": "article-distribution-1",
          "title": "Choose the binary SDK or source distribution"
        },
        {
          "id": "article-distribution-2",
          "title": "Verify what you downloaded"
        },
        {
          "id": "article-distribution-3",
          "title": "Portable installation"
        },
        {
          "id": "article-distribution-4",
          "title": "System package commands"
        },
        {
          "id": "article-distribution-5",
          "title": "Core SDK contents"
        },
        {
          "id": "article-distribution-6",
          "title": "Native linking and ThinLTO"
        },
        {
          "id": "article-distribution-7",
          "title": "Official source packages"
        },
        {
          "id": "article-distribution-8",
          "title": "Verify an installation"
        },
        {
          "id": "article-distribution-9",
          "title": "What to check after installation"
        },
        {
          "id": "article-distribution-10",
          "title": "Software release hashes versus documentation"
        }
      ]
    },
    {
      "slug": "faults",
      "title": "Exceptions and fault boundaries",
      "section": "Language",
      "summary": "Typed exceptions and native termination handling.",
      "html": "<h2 id=\"article-faults-1\" tabindex=\"-1\">A failure is a control-flow path</h2><p>Ordinary Clyth exceptions are typed values with nominal identities and messages. They are not an invitation to reconstruct the program’s state afterward. When a call raises, the generated code follows an exceptional continuation, discharges initialized owners whose scopes were exited, and selects the first matching catch. An owner still in scope at the handler survives.</p><h2 id=\"article-faults-2\" tabindex=\"-1\">Exceptions</h2><p>Declare a nominal exception family and raise a concrete leaf with a message. Catch the leaf or an enclosing category. Ordering matters when an earlier catch already handles a later category. Cleanup destroys initialized owners in exited scopes. A joined worker propagates its original exception.</p><h2 id=\"article-faults-3\" tabindex=\"-1\">Termination signals</h2><p>Use <code>ProcessControl.watchTermination()</code> and poll <code>stopping()</code> at a safe point. Normal Clyth control flow performs cleanup. An asynchronous signal handler is not a general entry point for allocation or language exception handling.</p><h2 id=\"article-faults-4\" tabindex=\"-1\">Catch the original worker exception</h2><p>A join participates in the same typed exception mechanism as an ordinary call. Here the parent catches the exact declared leaf and verifies its counted message. The enclosing owner would survive a handler boundary until its own scope exits.</p><pre data-check=\"run\"><code>exception WorkerError { Aborted }\nclythroutine worker() -&gt; int32 { raise WorkerError.Aborted(&quot;child&quot;); }\nint32 main() {\n    try {\n        Routine&lt;int32&gt; pending = run worker();\n        return pending.join();\n    }\n    catch (WorkerError.Aborted error) {\n        if (error.message == &quot;child&quot;) { return 0; }\n    }\n    return 1;\n}</code></pre><h2 id=\"article-faults-5\" tabindex=\"-1\">Observe cleanup at a handler boundary</h2><pre data-check=\"run\"><code>exception DeviceError { Packet { Truncated } }\nint32 releases = 0;\nstruct Guard {\n    void on_free() { releases = releases + 1; }\n}\nvoid decode() {\n    Guard g = new Guard();\n    raise DeviceError.Packet.Truncated(&quot;short packet&quot;);\n}\nint32 main() {\n    Vector&lt;int32&gt; outer = [42];\n    try { decode(); }\n    catch (DeviceError.Packet e) {\n        if (e.message != &quot;short packet&quot; || releases != 1) {\n            return 1;\n        }\n        return outer[0] - 42;\n    }\n    return 2;\n}</code></pre><p>The Guard belongs to decode. Raising Packet.Truncated exits that function, so its on_free runs before the handler. The handler catches the enclosing Packet category, checks the original message and confirms that exactly one cleanup happened. The outer Vector belongs to main and remains valid at that point. A return of zero therefore checks both failure propagation and lifetime behavior.</p><h2 id=\"article-faults-6\" tabindex=\"-1\">Order matters</h2><p>Catch the most specific categories before a broader category if different recovery behavior is required. The first matching handler wins. Handling a failure is not transactional rollback: a successful insertion or mutation that occurred before a later raise remains successful. Nor does every operating-system fault become a Clyth exception. Trusted native adapters define which errors they translate; signal handlers must obey the native asynchronous restrictions.</p><p>Continue with <a href=\"#/docs/concurrency\">Worker failures and join</a>.</p>",
      "keywords": "Exceptions and fault boundaries Typed exceptions and native termination handling.",
      "outline": [
        {
          "id": "article-faults-1",
          "title": "A failure is a control-flow path"
        },
        {
          "id": "article-faults-2",
          "title": "Exceptions"
        },
        {
          "id": "article-faults-3",
          "title": "Termination signals"
        },
        {
          "id": "article-faults-4",
          "title": "Catch the original worker exception"
        },
        {
          "id": "article-faults-5",
          "title": "Observe cleanup at a handler boundary"
        },
        {
          "id": "article-faults-6",
          "title": "Order matters"
        }
      ]
    },
    {
      "slug": "file-io",
      "title": "File I/O",
      "section": "Standard Library",
      "summary": "Use counted byte buffers for files and explicitly close when errors matter.",
      "html": "<h2 id=\"article-file-io-1\" tabindex=\"-1\">Treat a file as a resource with a lifetime</h2><p>A file handle differs from a string: copying its address would not create another independent resource with a safe close operation. Use the standard FileStream interface, preserve the owner while passing views, and check the results of reads and writes. The operating system can return a partial count, an end-of-file condition or an error. Those outcomes have application meaning and should not be collapsed into a generic successful operation.</p><h2 id=\"article-file-io-2\" tabindex=\"-1\">Open and read</h2><p>Construct a <code>FileStream</code> with a path and open mode. Its <code>read</code> and <code>write</code> methods take a view of a byte vector plus an offset and count. Preserve the buffer owner for the call.</p><h2 id=\"article-file-io-3\" tabindex=\"-1\">Finish a write</h2><p>Use <code>flush()</code> and <code>close()</code> to observe buffered I/O failures at an explicit boundary. The destruction hook disposes of any outstanding stream on normal and exceptional exits. The public implementation is in <code>stdlib/file.clyth</code>.</p><h2 id=\"article-file-io-4\" tabindex=\"-1\">Round-trip a binary file</h2><p>The following example creates <code>payload.bin</code> in the working directory. The byte count and middle byte demonstrate that the file helpers preserve embedded zeros. For repeated or partial I/O use a <code>FileStream</code> and inspect each returned count.</p><pre data-check=\"run\"><code>int32 main() {\n    if (writeFile(&quot;payload.bin&quot;, &quot;A\\0B&quot;) != 3) { return 1; }\n    Vector&lt;uint8&gt; contents = new Vector&lt;uint8&gt;();\n    if (readBytes(&quot;payload.bin&quot;, contents) != 3) { return 2; }\n    if (contents[0] != 65 || contents[1] != 0 || contents[2] != 66) { return 3; }\n    return 0;\n}</code></pre><h2 id=\"article-file-io-5\" tabindex=\"-1\">What the binary example establishes</h2><p>The write asks the operating system to preserve three bytes. The read populates a byte vector rather than treating a zero byte as the end of a string. The checks verify the reported counts and each byte in order. Run this listing in a disposable working directory: it creates or replaces payload.bin. A successful exit is zero; inspect that file with a byte-oriented tool if you want to see the exact content.</p><h2 id=\"article-file-io-6\" tabindex=\"-1\">For a stream longer than one buffer</h2><p>Keep one owned FileStream open and reuse an appropriately sized byte vector. Track the number of bytes actually returned by each read; advance only by that count and stop or report an error according to the stream contract. For writes, compare the returned count with the requested interval. Call flush and close when the caller needs to observe completion failures rather than relying solely on destruction. Scope-exit cleanup still releases a remaining stream if an exception bypasses explicit close.</p><h2 id=\"article-file-io-7\" tabindex=\"-1\">Experimental serial devices</h2><p><code>serial@0.1.2</code> supplies a native Clyth API and a musl Linux tty supervisor. It supports counted reads and writes, deadlines, exclusive access, baud and framing configuration, flow control and restoration on explicit close or scope exit. Six pseudo-terminal test groups passed on x86-64 Linux and inside a full-system emulated AArch64 Linux guest running musl. They exercised partial transfers, unsupported settings and cleanup after failures. A physical UART, Raspberry Pi board and hardware handshaking still need device tests. Cross-target serial qualification does not establish an ARM64 compiler SDK release. See <a href=\"#/docs/modules\">source package installation</a> and <a href=\"https://github.com/mali5820k/clyth-serial\">clyth-serial repository README</a>.</p><p>Version 0.1.2 closes both streams on truncated replies, terminal status and buffered write failures while the application still holds the failed port. A valid final partial transfer reports its count. The release exercises pseudo-terminals on x86-64 and in an AArch64 Linux guest. Physical UART timing and board signaling need hardware qualification.</p><h2 id=\"article-file-io-8\" tabindex=\"-1\">Serial communication is an optional package</h2><p>A pseudo-terminal is useful for checking framing, partial I/O and resource restoration without a physical board. It is not evidence about real UART electrical signaling, hardware flow-control timing or a Raspberry Pi’s device configuration. Install the serial package through <a href=\"#/docs/package-manager\">clythp</a> and consult <a href=\"https://github.com/mali5820k/clyth-serial\">its own repository</a> for the exact versioned examples.</p>",
      "keywords": "File I/O Use counted byte buffers for files and explicitly close when errors matter.",
      "outline": [
        {
          "id": "article-file-io-1",
          "title": "Treat a file as a resource with a lifetime"
        },
        {
          "id": "article-file-io-2",
          "title": "Open and read"
        },
        {
          "id": "article-file-io-3",
          "title": "Finish a write"
        },
        {
          "id": "article-file-io-4",
          "title": "Round-trip a binary file"
        },
        {
          "id": "article-file-io-5",
          "title": "What the binary example establishes"
        },
        {
          "id": "article-file-io-6",
          "title": "For a stream longer than one buffer"
        },
        {
          "id": "article-file-io-7",
          "title": "Experimental serial devices"
        },
        {
          "id": "article-file-io-8",
          "title": "Serial communication is an optional package"
        }
      ]
    },
    {
      "slug": "functions",
      "title": "Functions and borrowed results",
      "section": "Language",
      "summary": "A function can return a view when the caller can establish its backing lifetime.",
      "html": "<h2 id=\"article-functions-1\" tabindex=\"-1\">A call is also a lifetime boundary</h2><p>A function’s parameter and result types describe what the caller is allowed to supply and what the callee returns. Ordinary scalar parameters carry values. An owning copyable argument requests the appropriate independent value where the contract calls for it; a consuming API takes responsibility on its documented successful path. A view parameter instead grants access to existing backing without transferring destruction authority. This is why selecting a parameter type matters even when both declarations look similar in source.</p><h2 id=\"article-functions-2\" tabindex=\"-1\">Follow a borrowed result</h2><p>A read-only operation can accept a borrowed value. The word <code>view</code> also permits mutation when its access contract permits it. A returned view must still refer to a live owner. In this example the return value of <code>first</code> refers to an element owned by <code>groups</code>.</p><pre data-check=\"run\"><code>view&lt;Vector&lt;int32&gt;&gt; first(view&lt;Vector&lt;Vector&lt;int32&gt;&gt;&gt; groups) {\n    return groups[0];\n}\nint32 main() {\n    Vector&lt;Vector&lt;int32&gt;&gt; groups = new Vector&lt;Vector&lt;int32&gt;&gt;();\n    groups.push(new Vector&lt;int32&gt;());\n    view&lt;Vector&lt;int32&gt;&gt; child = first(groups);\n    child.push(42);\n    return groups[0][0] - 42;\n}</code></pre><h2 id=\"article-functions-3\" tabindex=\"-1\">Across calls and modules</h2><p>Destroying the owner or replacing the selected element can invalidate the returned view. A local owner that is destroyed on return cannot back an escaping view. Module interfaces retain the type and lifetime information used for checking the client. The public profile supports selected typed function references. General captured closures and arbitrary native callbacks require separate support.</p><h2 id=\"article-functions-4\" tabindex=\"-1\">What the caller must preserve</h2><p>In the example, first does not allocate another child Vector. The result refers to the element already owned by groups. The caller’s push through child changes that element. It is valid to read groups[0][0] afterward because the parent collection and child owner remain alive. A function returning a view into a local object destroyed at return would not satisfy this contract. A view also cannot be used as a substitute for an owner when calling a consuming insertion.</p><h2 id=\"article-functions-5\" tabindex=\"-1\">When to return an owning value instead</h2><p>Return an owning value when the result must outlive the input or represent independently mutable state. Return a view when the result is meant to access the caller’s existing object and the lifetime can be checked. If a record does not implement a copy contract, making an independent copy may be invalid; that is a reason to design an explicit transfer API, not to duplicate destruction authority.</p><h2 id=\"article-functions-6\" tabindex=\"-1\">Generics and call effects</h2><p>Explicit generic type arguments select a concrete specialization. The compiler can use the selected signatures to check result storage and ownership. It may omit a redundant snapshot across a call that provably preserves the backing, but mutation, exception behavior or unknown effects can constrain this. Native callback support is narrower than ordinary Clyth calls, so do not infer arbitrary closure or FFI behavior from the existence of callable values.</p><p>Continue with <a href=\"#/docs/structs\">Structs, methods and protocols</a>.</p>",
      "keywords": "function parameters return view origin callable",
      "outline": [
        {
          "id": "article-functions-1",
          "title": "A call is also a lifetime boundary"
        },
        {
          "id": "article-functions-2",
          "title": "Follow a borrowed result"
        },
        {
          "id": "article-functions-3",
          "title": "Across calls and modules"
        },
        {
          "id": "article-functions-4",
          "title": "What the caller must preserve"
        },
        {
          "id": "article-functions-5",
          "title": "When to return an owning value instead"
        },
        {
          "id": "article-functions-6",
          "title": "Generics and call effects"
        }
      ]
    },
    {
      "slug": "getting-started",
      "title": "Getting started: install, compile and run",
      "section": "Project",
      "summary": "Install the released SDK, build your first native executable and interpret the result.",
      "html": "<h2 id=\"article-getting-started-1\" tabindex=\"-1\">1. Choose an installation</h2><p>The compiler runs on the qualified x86-64 Linux host profile. Fedora/Nobara users can use the RPM, Debian/Ubuntu users can use the DEB, and other compatible Linux users can extract the portable SDK. Start at the <a href=\"https://github.com/mali5820k/Cobralyth/releases\">compiler releases</a>. Use the release manifest to identify the matching files. <a href=\"#/docs/distribution\">Distribution and installation</a> covers verification, upgrading, removal and platform requirements.</p><pre data-check=\"shell\"><code>clythc --metadata</code></pre><p>If that command is not found after extracting a portable archive, add the extracted SDK’s bin directory to your PATH, or use its absolute path. Do not separate the compiler entrypoint from the SDK files it locates relative to its installation.</p><h2 id=\"article-getting-started-2\" tabindex=\"-1\">2. Write a real Hello World</h2><p>Create an empty working directory and save the following as <code>main.clyth</code>. This is the Hello World example from the release source tree. It uses the standard library’s counted byte I/O rather than assuming a C printf declaration or a special console primitive.</p><pre data-check=\"run\"><code>// SPDX-FileCopyrightText: 2026 Muhammad H. Ali\n// SPDX-License-Identifier: MIT\nint32 main() {\n    FileStream console = new FileStream(&quot;/dev/stdout&quot;, &quot;wb&quot;);\n    Vector&lt;uint8&gt; message = string_to_bytes(&quot;Hello, world!\\n&quot;);\n    int32 written = console.write(message, 0, message.size());\n    console.close();\n    if (written != message.size()) { return 1; }\n    return 0;\n}</code></pre><p>The <code>FileStream</code> constructor opens standard output on Linux. <code>string_to_bytes</code> builds the bytes to write; the last byte is a newline. The call writes from offset zero for the entire length. Closing the stream gives the program an explicit I/O completion boundary. The return value of the write is compared with the requested count, so a short write is not silently treated as success. If an exception interrupts the operation, initialized owners still follow their cleanup contracts.</p><h2 id=\"article-getting-started-3\" tabindex=\"-1\">3. Check, compile and execute</h2><pre data-check=\"shell\"><code>clythc check main.clyth --diagnostic-format text\nclythc build main.clyth -o hello\n./hello</code></pre><p>The expected output is <code>Hello, world!</code> followed by a newline. The build produces an ordinary native executable, not an interpreted script. Successful compilation is normally quiet. Run <code>echo $?</code> immediately after the program to inspect its exit status; zero means the write completed as expected.</p><h2 id=\"article-getting-started-4\" tabindex=\"-1\">4. Change something and inspect a diagnostic</h2><p>Change the reference to <code>message</code> in the call to <code>console.write</code> to a misspelling and run the check command again. The primary diagnostic identifies the unresolved name and its source range; a suggestion may identify the in-scope spelling. Restore the correct name before building. You do not need to understand LLVM or the ownership engine to fix a spelling error.</p><h2 id=\"article-getting-started-5\" tabindex=\"-1\">5. Learn the value model</h2><p>The next article starts with simple integers and control flow before introducing objects and views. It is worth learning the difference between a copy and a transfer early: those operations have visible consequences in collections, function arguments and concurrent workers.</p><p>Continue with <a href=\"#/docs/basics\">Basics and control flow</a>.</p><h2 id=\"article-getting-started-6\" tabindex=\"-1\">Building the compiler itself (optional)</h2><p>This is a separate developer workflow. The Go seed and source-only bootstrap are intended for compiler contributors and reproducibility, not for installing Clyth or compiling an ordinary program. See <a href=\"#/docs/bootstrap-versioning\">Bootstrap seed and compiler generations</a> for the build and verification instructions.</p>",
      "keywords": "Getting Started Build and install the qualified Linux x86-64 SDK from the checkout.",
      "outline": [
        {
          "id": "article-getting-started-1",
          "title": "1. Choose an installation"
        },
        {
          "id": "article-getting-started-2",
          "title": "2. Write a real Hello World"
        },
        {
          "id": "article-getting-started-3",
          "title": "3. Check, compile and execute"
        },
        {
          "id": "article-getting-started-4",
          "title": "4. Change something and inspect a diagnostic"
        },
        {
          "id": "article-getting-started-5",
          "title": "5. Learn the value model"
        },
        {
          "id": "article-getting-started-6",
          "title": "Building the compiler itself (optional)"
        }
      ]
    },
    {
      "slug": "hashing",
      "title": "Hashing and grouped lookup",
      "section": "Standard Library",
      "summary": "How key semantics, filtering and payload storage work together.",
      "html": "<h2 id=\"article-hashing-1\" tabindex=\"-1\">A hash is a hint, not equality</h2><p>A hash table reduces the set of possible matches by computing a hash and selecting candidate storage. Different values may have the same hash; the equality method resolves the actual match. The one rule a custom key must obey is that equal keys produce equal hashes. Changing a key’s hash-relevant fields after insertion without updating the table would break that lookup contract.</p><h2 id=\"article-hashing-2\" tabindex=\"-1\">From hash to a key match</h2><p>The table chooses a group from the hash and filters its control bytes for matching fingerprints. A candidate still needs full key equality. Overflow information determines whether probing continues. Equal keys must produce equal hashes. The public operations must preserve that rule across insertion, replacement, erasure and table growth.</p><h2 id=\"article-hashing-3\" tabindex=\"-1\">Byte sequences and integer keys</h2><p>Counted byte hashing includes embedded zeros. Production byte hashing uses RapidHash. The private integer hasher applies a single-word multiplier and folded product adapted from unordered_dense. A hash identifies candidates and is unsuitable as evidence of key equality. Cryptographic authentication requires a separately qualified primitive.</p><h2 id=\"article-hashing-4\" tabindex=\"-1\">Payload and enumeration</h2><p>CC supplies row operations and the zero-width Set payload. Boost.Unordered supplied grouped metadata, lookup and erasure techniques. Clyth supplies ownership-aware publication and rollback, copy effects and independent compiler proofs. The compiler can choose compact construction for suitable managed clones with predictable access. Public copy and traversal semantics continue to apply. <a href=\"#/docs/third-party\">Component attribution</a>.</p><h2 id=\"article-hashing-5\" tabindex=\"-1\">Check the integrity of public bytes</h2><p>Two separately built native Clyth modules compute unkeyed digests. <code>digest</code> accepts a counted byte vector and returns its BLAKE2b-256 digest. <code>sha256</code> offers a streaming context: <code>update(input, offset, count)</code> may be called with successive chunks, <code>finishHex()</code> finalizes the context and <code>reset()</code> starts another digest. Both preserve embedded zero bytes. Package identity checks need a trusted expected digest or signed manifest.</p><p>The BLAKE2b port was compared with pinned Monocypher and Python on 264 binary inputs. SHA-256 was tested on 145 distinct inputs and 741 chunked cases against the pinned Mbed TLS implementation and Python. These gates cover public-data hashing. TLS, certificate validation, keyed authentication and secret-dependent side-channel behavior require separate qualification.</p><h2 id=\"article-hashing-6\" tabindex=\"-1\">Implement a record key</h2><pre data-check=\"run\"><code>struct Key : Protocols(Copyable&lt;Key&gt;, Hashable, Equalable) {\n    int32 id;\n    uintptr hash() { return hash_value(this.id); }\n    bool equals(auto other) { return this.id == other.id; }\n    Key deepCopy() {\n        Key k = new Key();\n        k.id = this.id;\n        return k;\n    }\n}\nint32 main() {\n    Map&lt;Key,int64&gt; rows = new Map&lt;Key,int64&gt;();\n    Key k = new Key();\n    k.id = 12;\n    rows.put(k, 42);\n    return cast&lt;int32&gt;(rows.get(k)) - 42;\n}</code></pre><p>This record uses id both for equality and hashing, and supplies a deepCopy that creates a fresh key value. Inserting it associates 12 with 42. The later lookup uses the same logical key, not a promise about its address or position in the table. A record with two fields can choose an equality rule involving both; the hash must remain consistent with whichever fields the equality rule uses.</p><h2 id=\"article-hashing-7\" tabindex=\"-1\">Why revision 7 changed custom hash preparation</h2><p>The grouped Map implementation selects a starting control group from hash bits. In a deliberately colliding workload of 16,384 keys, the user hash key / 16 supplied 1,024 distinct hashes, all with zero high bits. Earlier grouped storage sent every insertion to the same initial group. Revision 7 mixes user-supplied hashes before group selection, while preserving the built-in hash paths. That spreads distinct hashes without changing the equality contract. Sixteen keys sharing exactly the same hash still collide; no deterministic mixer can separate equal input hashes without additional key information. Truly identical hashes retain worst-case quadratic construction.</p><p>The release benchmark explorer records the corrected result and comparison lanes. The custom hash path is not a cryptographic defense, and neither a private table hash nor a noncryptographic byte hash is an authenticity check.</p><h2 id=\"article-hashing-8\" tabindex=\"-1\">Cryptographic digests are a different use case</h2><p>Package integrity uses a trusted expected digest of the release archive and its notice companion. This is not equivalent to the table’s candidate hash. The digest and sha256 packages have independent versions and upstream notices. Install and compile their examples through <a href=\"#/docs/package-manager\">the source-package workflow</a>; do not replace a qualified TLS provider with a public-data digest primitive.</p>",
      "keywords": "RapidHash Boost grouped lookup fingerprints integer mixing managed clone unordered_dense",
      "outline": [
        {
          "id": "article-hashing-1",
          "title": "A hash is a hint, not equality"
        },
        {
          "id": "article-hashing-2",
          "title": "From hash to a key match"
        },
        {
          "id": "article-hashing-3",
          "title": "Byte sequences and integer keys"
        },
        {
          "id": "article-hashing-4",
          "title": "Payload and enumeration"
        },
        {
          "id": "article-hashing-5",
          "title": "Check the integrity of public bytes"
        },
        {
          "id": "article-hashing-6",
          "title": "Implement a record key"
        },
        {
          "id": "article-hashing-7",
          "title": "Why revision 7 changed custom hash preparation"
        },
        {
          "id": "article-hashing-8",
          "title": "Cryptographic digests are a different use case"
        }
      ]
    },
    {
      "slug": "historical-specifications",
      "title": "Historical specifications",
      "section": "Project",
      "summary": "The current Clyth V1.0.0 manual and preserved earlier non-normative specification snapshots.",
      "html": "<h2 id=\"article-historical-specifications-1\" tabindex=\"-1\">Read the correct edition for your purpose</h2><p>The current specification is the normative contract for ordinary Clyth V1.0.0 source. The archived documents explain earlier proposals and why the current design is different. They intentionally retain superseded syntax, raw-pointer rules and ownership terminology. Do not use those earlier listings to determine whether a program compiles today.</p><h2 id=\"article-historical-specifications-2\" tabindex=\"-1\">Current language specification</h2><p>The authoritative source contract is <strong>Clyth Language Specification — Version 1.0.0</strong>. The current edition and its accompanying source are supplied below.</p><div class=\"download-card\"><div><strong>Clyth Language Specification — Version 1.0.0</strong></div><div class=\"download-actions\"><a class=\"button primary\" href=\"specifications/current/Clyth_V1.0.0_Language_Specification.pdf\">PDF</a><a class=\"button secondary\" href=\"specifications/current/Clyth_V1.0.0_Language_Specification.tex\">LaTeX source</a></div></div><h2 id=\"article-historical-specifications-3\" tabindex=\"-1\">Earlier specifications</h2><p>Original historical PDFs and source files are preserved in <code>specifications/historical/</code> for research and provenance. They do not define the current language.</p><p><a href=\"specifications/historical/2026-09-20-virtual-reference-draft/Clyth_V1.0.0_Virtual_Reference_Draft.pdf\">Virtual-reference draft (historical PDF)</a></p><p><a href=\"specifications/historical/2026-11-21-pre-value-ownership-v1/Clyth_V1.0.0_Language_Specification.pdf\">Earlier V1 draft (historical PDF)</a></p><p>For a readable chronology of the transition, see <a href=\"#/docs/development-history\">Development history</a>. For current examples, see <a href=\"#/docs/language\">the language guide</a>.</p>",
      "keywords": "historical specification draft pdf tex",
      "outline": [
        {
          "id": "article-historical-specifications-1",
          "title": "Read the correct edition for your purpose"
        },
        {
          "id": "article-historical-specifications-2",
          "title": "Current language specification"
        },
        {
          "id": "article-historical-specifications-3",
          "title": "Earlier specifications"
        }
      ]
    },
    {
      "slug": "https",
      "title": "HTTP services and experimental TLS",
      "section": "Standard Library",
      "summary": "Build a native HTTP service, choose a protocol, and understand the current experimental TLS boundary.",
      "html": "<h2 id=\"article-https-1\" tabindex=\"-1\">Choose the level of the API</h2><p>The Clyth networking prelude exposes basic socket and process facilities. The independently versioned h2wire package implements H2O-derived HTTP/2 protocol operations; web is the higher-level framework providing routing, middleware, request and response objects and service control. Applications that need low-level protocol access can use h2wire directly. Ordinary web applications normally start with web.</p><table><thead><tr><th>Layer</th><th>Package</th><th>Responsibility</th></tr></thead><tbody><tr><td>System interface</td><td>Standard library</td><td>TCP sockets, counted buffers, process and shutdown facilities.</td></tr><tr><td>HTTP/2 protocol</td><td>h2wire</td><td>Framing, streams and protocol-level processing.</td></tr><tr><td>Web framework</td><td>web</td><td>Routes, parameters, middleware, request and response handling.</td></tr><tr><td>Secure transport</td><td>tlsio / tlsclient / tlsserver and companion assets</td><td>Experimental TLS profiles and qualified fallback components; not general production-native TLS.</td></tr></tbody></table><h2 id=\"article-https-2\" tabindex=\"-1\">Your first HTTP service</h2><p>Use the installed SDK and the public registry configured in <a href=\"#/docs/package-manager\">the package guide</a>. Install web 0.1.1 and its dependencies in an empty project:</p><pre data-check=\"shell\"><code>clythp lock web@0.1.1\nclythp sync clyth.lock</code></pre><p>Save the following release example as main.clyth. It is a long-running service; the example requires the web package and its declared prerequisites. The example is taken from the release source tree rather than invented as a new framework API.</p><pre data-check=\"service-example\"><code>// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\nimport web\n\nstruct Greeting {\n    bool before(view&lt;HttpRequest&gt; request, view&lt;HttpResponse&gt; reply) { return true; }\n    void handle(int32 route, view&lt;HttpRequest&gt; request, view&lt;HttpResponse&gt; reply) {\n        reply.text(200, &quot;Hello from Clyth&quot;);\n    }\n}\nint32 main() {\n    HttpRouter router = new HttpRouter();\n    router.add(&quot;GET&quot;, &quot;/&quot;, 1);\n    Greeting app = new Greeting();\n    return serveHttp&lt;Greeting&gt;(app, router, 8080);\n}</code></pre><p>The Greeting record has a before hook that returns true, allowing the request to reach handle. The handler receives non-owning request and response views; it uses the provided reply rather than acquiring ownership of the connection. The router associates GET / with route number 1. serveHttp runs the service with the configured router on port 8080. The default listener in this example is plaintext prior-knowledge HTTP/2 on loopback. The <a href=\"https://github.com/mali5820k/clyth-http\">web package README</a> documents the listener and shutdown commands. The service must be stopped before starting another process on the same port.</p><pre data-check=\"shell\"><code>clythc build main.clyth -o greeting\n./greeting</code></pre><p>In a second terminal use a curl build that supports HTTP/2:</p><pre data-check=\"shell\"><code>curl --http2-prior-knowledge http://127.0.0.1:8080/</code></pre><p>The expected response body is <code>Hello from Clyth</code>. Stop the service with Ctrl+C. The complete service example in the web repository shows explicit IPv4 listener selection, named route parameters, JSON request parsing, repeated headers, binary data, error handling and worker supervision. Use the matching package version, not an old source copy from the compiler workspace.</p><h2 id=\"article-https-3\" tabindex=\"-1\">Extend the example without changing its resource model</h2><p>Register method and path patterns with positive route IDs. The router chooses the first full match in registration order. A segment such as :name captures a nonempty segment; request.parameter(\"name\") exposes the captured bytes. Raw paths, query strings and percent escapes have their own meanings. Validate externally supplied data before using it to select a file, account or other application resource.</p><p>The before hook can set a response and return false to short-circuit a handler. Handle dispatches the selected route. A request body and header snapshot belong to the exchange; the views provided to the handler do not permit retaining that backing after the request ends. A response can use text, counted content or a valid native JSONModel. The server distinguishes handler failures from transport errors and does not expose private exception messages as ordinary error responses.</p><p>Workers have independent process-local application state in the supported supervisor configuration. A handler is synchronous, so a slow handler can hold up other work on that event-loop thread. Consider the application’s blocking operations and response size when interpreting throughput measurements.</p><h2 id=\"article-https-4\" tabindex=\"-1\">Persistent plaintext HTTP/1.1 and prior-knowledge HTTP/2</h2><p>Revision 7 qualifies web@0.1.1 for persistent HTTP/1.1. The previous 0.1.0 closed a connection after a request; retaining both releases preserves reproducibility. The new listener supports reuse, ordered pipelining and Connection: close. Its request framing, header/body limits, timeout and failure behavior are part of the documented implementation profile. HTTP/2 uses the h2wire path; do not confuse plaintext HTTP/2 with HTTPS or assume an HTTP/1.1 client can use a prior-knowledge HTTP/2 listener.</p><p>The release’s repeated framework benchmarks separate protocol, connection count, worker count and response path. An application benchmark showing good throughput does not establish general HTTPS performance or protocol coverage. See <a href=\"#/docs/benchmarking\">the measured configurations</a>.</p><h2 id=\"article-https-5\" tabindex=\"-1\">Listener limits and worker configuration</h2><p>The <code>web</code> module uses the H2O-derived <code>h2wire</code> module for prior-knowledge cleartext HTTP/2. An alternative HTTP/1.1 listener uses the same router, handler, middleware and response APIs. The service example handles named route parameters, repeated headers, binary bodies and native JSON. Choose <code>startIPv4</code> for HTTP/2 or <code>startHttp1IPv4</code> for HTTP/1.1. With web 0.1.1 the HTTP/1.1 listener reuses connections, processes pipelined requests in order and honors Connection: close. Each request has a 16 KiB header limit and 1 MiB decoded body limit. It accepts fixed Content-Length and bounded chunked input. Handlers run synchronously with buffered bodies. The supervisor runs independent worker processes on the selected address.</p><h2 id=\"article-https-6\" tabindex=\"-1\">Choose the TLS client profile</h2><p>The experimental client uses X25519, ChaCha20-Poly1305, SHA-256/HKDF and RSA-PSS-SHA256 CertificateVerify. Supply a pinned RSA root, an exact DNS SAN and trusted UTC. The constrained X.509 verifier accepts a unique chain through up to four supplied intermediates and checks certificate signatures, dates, usage and path-length limits. Ambiguous issuers and unused intermediates fail. Provisioning roots and checking revocation are deployment responsibilities. General Web PKI and resumptions are outside this profile.</p><h2 id=\"article-https-7\" tabindex=\"-1\">Require a negotiated protocol</h2><p>Use <code>tlsNegotiateProtocol(transport, rootDER, dns, utc, protocol)</code> to offer one protocol and require its authenticated confirmation. OpenSSL peers negotiated both <code>h2</code> and <code>http/1.1</code>. A missing or unoffered selection fails before the caller receives application keys. Existing <code>tlsNegotiate</code> callers send no ALPN. The package manager uses a separate OpenSSL transport.</p><h2 id=\"article-https-8\" tabindex=\"-1\">Attach streams and own their cleanup</h2><p>The <code>tlsio</code> source module accepts ownership of a connected or accepted TCP socket, or two open file streams. All three forms run the client handshake. <code>writeAll</code> divides data across records. <code>readInto</code> preserves unread authenticated bytes. A positive-length read returns zero after authenticated closure. A failed channel closes the transport and erases its owned traffic keys, including when the caller retains the failed channel. The test exchanged 33,200 outbound and 25,001 inbound bytes across unaligned buffers. Original source, package notices and runnable commands accompany each module.</p><h2 id=\"article-https-9\" tabindex=\"-1\">Serve HTTPS with the experimental TLS server</h2><p>The <code>tlsserver</code> package accepts an already connected transport, checks the configured DNS name and required ALPN, performs ephemeral X25519, authenticates the handshake transcript and supplies traffic keys after verifying the client’s Finished. A dedicated signer holds the RSA private key and uses OpenSSL 3.5.9 EVP for RSA-PSS-SHA256. The Clyth server sends the transcript digest and receives the signature through private inherited pipes. The launcher and signer run under the same account.</p><p>The experimental TLS loopback example serves one exchange per connection; this limit is distinct from the persistent plaintext web@0.1.1 listener. It uses ChaCha20-Poly1305/SHA-256 and either <code>h2</code> or <code>http/1.1</code>, with the web router and middleware. Independent OpenSSL and native Clyth clients completed authenticated exchanges. The checks cover required SNI and ALPN, an untrusted issuer, a mismatched signing key, Finished validation and orderly closure. Client certificates, resumption and early data are outside this profile. Independent security review remains open. The server package README gives build commands, limits and signer notices.</p><h2 id=\"article-https-10\" tabindex=\"-1\">Present a certificate chain</h2><p>Construct <code>TlsServerIdentity</code> from the RSA leaf and an ordered list of up to four intermediates, then call <code>tlsAcceptIdentity</code>. Each issuer follows its child and the trusted root stays with the client. The server limits each certificate to 65,536 bytes and the Certificate message body to 128 KiB. OpenSSL observed a 19,930-byte leaf followed by its intermediate across TLS record boundaries. The native Clyth client authenticated the same chain and fetched JSON. The single-leaf <code>tlsAcceptProtocol</code> entry point remains available.</p><h2 id=\"article-https-11\" tabindex=\"-1\">Run independent HTTPS workers</h2><p>Each worker accepts connections with its own signer process, private pipes and a two-second limit per signing operation. On loopback, the one-worker and four-worker groups each served HTTP/1.1 and HTTP/2. Requests to <code>/worker</code> identified every worker in the four-process groups. Forced worker or signer loss produced a failing supervisor exit and the group reaped every process. The experimental HTTPS sample handles one exchange per connection and buffers bounded application data. The server module, application, signer and retained OpenSSL notices have separate identities.</p><h2 id=\"article-https-12\" tabindex=\"-1\">Native TLS qualification preview</h2><p>The core SDK uses clythp’s qualified OpenSSL HTTPS transport. The independently distributed experimental HTTPS server companion retains the OpenSSL-backed private RSA signer. The optional native TLS archive contains separately built Clyth candidates. The HTTP application returned the authenticated response “Hello Ada” over HTTP/1.1 and HTTP/2 with AES-128-GCM or ChaCha20-Poly1305. Both X25519 and P-256 exchanges were tested against OpenSSL. Independent clients and servers exercised the two traffic directions, the client transcript across HelloRetryRequest, ticket discard, and authenticated KeyUpdate responses. The preview does not implement session resumption.</p><p>The experimental certificate path builder checks RSA and ECDSA signatures, trust anchors, issuer constraints, validity dates, key usages and DNS/IP service identities within its documented profile. Its package client verified real GitHub release redirects and a PyPI archive with a purpose-filtered trust snapshot. In the 0.4 preview an operator can require a concrete policy OID, supply signed direct CRLs, or require both. Each additional constraint applies alongside the local trust-key exclusions. The client rejects a revoked leaf or intermediate before sending HTTP data. The blinded 4096-bit native signer completed the three measured requests within the existing two-second service deadline on the qualification host. Supported policy mappings and direct CRLs have bounded profiles. Online revocation, other platform trust stores and independent security review remain outstanding. The preview remains an opt-in research artifact. Its source notices, exact binary identities and qualification receipts accompany it.</p><h2 id=\"article-https-13\" tabindex=\"-1\">Which security claim is appropriate?</h2><p>The native TLS implementation is experimental even when an interoperability or certificate-path test passes. The installed package client and qualified service helpers retain established OpenSSL providers where native replacements have not been sufficiently qualified. Certificate path, service identity, trust policy, revocation, timing and platform coverage are different security questions. No performance result or successful handshake alone establishes all of them. Consult the <a href=\"https://github.com/mali5820k/clyth-native-tls-preview\">native TLS preview repository</a> and its release evidence before relying on that profile.</p>",
      "keywords": "HTTP H2O HTTP/2 socket musl TLS status",
      "outline": [
        {
          "id": "article-https-1",
          "title": "Choose the level of the API"
        },
        {
          "id": "article-https-2",
          "title": "Your first HTTP service"
        },
        {
          "id": "article-https-3",
          "title": "Extend the example without changing its resource model"
        },
        {
          "id": "article-https-4",
          "title": "Persistent plaintext HTTP/1.1 and prior-knowledge HTTP/2"
        },
        {
          "id": "article-https-5",
          "title": "Listener limits and worker configuration"
        },
        {
          "id": "article-https-6",
          "title": "Choose the TLS client profile"
        },
        {
          "id": "article-https-7",
          "title": "Require a negotiated protocol"
        },
        {
          "id": "article-https-8",
          "title": "Attach streams and own their cleanup"
        },
        {
          "id": "article-https-9",
          "title": "Serve HTTPS with the experimental TLS server"
        },
        {
          "id": "article-https-10",
          "title": "Present a certificate chain"
        },
        {
          "id": "article-https-11",
          "title": "Run independent HTTPS workers"
        },
        {
          "id": "article-https-12",
          "title": "Native TLS qualification preview"
        },
        {
          "id": "article-https-13",
          "title": "Which security claim is appropriate?"
        }
      ]
    },
    {
      "slug": "json",
      "title": "JSON",
      "section": "Standard Library",
      "summary": "Parse, inspect and serialize JSON through the compiler-owned native Clyth library.",
      "html": "<h2 id=\"article-json-1\" tabindex=\"-1\">Parse once, then work with the document</h2><p>The JSON API is part of the native standard library; an application does not need to install a separate JSON package. The first useful distinction is between JSON text, the parsed model and a selected value. Parsing validates syntax and creates a model. Inspect valid() before accessing its root. From there, keyed access and iteration operate on the document’s value types. JSONModel is the current public API name, not a historical alias to remove.</p><h2 id=\"article-json-2\" tabindex=\"-1\">Tree interface</h2><pre data-check=\"run\"><code>int32 main() {\n    JSONModel model = JSON.parse(&quot;{\\&quot;answer\\&quot;:42}&quot;);\n    if (!model.valid()) { return 1; }\n    JSONValue root = model.root();\n    JSONValue answer = root[&quot;answer&quot;];\n    if (answer.write() != &quot;42&quot;) { return 2; }\n    return 0;\n}</code></pre><h2 id=\"article-json-3\" tabindex=\"-1\">Counted input and streaming</h2><p><code>JsonDocument</code> supports parsing and serialization. Object and array iteration use keys, values or entries according to the receiver. Embedded NULs in escaped JSON strings are preserved. The native implementation is independently written. yyjson supplies a differential oracle for validation.</p><h2 id=\"article-json-4\" tabindex=\"-1\">Inspect an array without reparsing it</h2><p>The implicit prelude supplies <code>JSON</code>, <code>JSONModel</code>, <code>JSONValue</code> and the streaming <code>JsonDocument</code>. Membership on an object checks its keys. Iterating the array visits its values. A malformed document yields an invalid model, which the caller should check before inspecting the root. The correctness suite uses yyjson as a separate oracle.</p><pre data-check=\"run\"><code>int32 main() {\n    JSONModel model = JSON.parse(&quot;{\\&quot;items\\&quot;:[4,2]}&quot;);\n    if (!model.valid()) { return 1; }\n    JSONValue root = model.root();\n    if (!(&quot;items&quot; in root)) { return 2; }\n    int32 count = 0;\n    for (value in root[&quot;items&quot;]) { count = count + 1; }\n    return count - 2;\n}</code></pre><h2 id=\"article-json-5\" tabindex=\"-1\">Understand the two examples</h2><p>In the first example, the source is an escaped Clyth string containing a JSON object. The JSON parser sees the quotes as ordinary bytes after Clyth string escaping. The root is an object; answer selects its number. Calling write on that value serializes the number as JSON text, which is compared with the expected string 42. In the second example, membership verifies that items exists before iterating its array. The loop counts two values without reparsing the source.</p><table><thead><tr><th>API</th><th>Meaning</th></tr></thead><tbody><tr><td>JSON.parse(text)</td><td>Parse counted source; returns JSONModel.</td></tr><tr><td>model.valid()</td><td>Check whether parsing succeeded.</td></tr><tr><td>model.root()</td><td>Obtain a JSONValue snapshot.</td></tr><tr><td>root[\"key\"]</td><td>Select an object member.</td></tr><tr><td>value in array</td><td>Iteration via foreach visits array values.</td></tr><tr><td>\"key\" in object</td><td>Test object key membership.</td></tr><tr><td>value.write()</td><td>Serialize the selected JSON value.</td></tr></tbody></table><h2 id=\"article-json-6\" tabindex=\"-1\">Malformed input, values and ownership</h2><p>A malformed input produces an invalid model; do not continue as if it were an empty object. A JSON null, absent key and invalid document are different situations. Check validity and membership according to the meaning of the application. The document snapshot and selected values follow their public value semantics; do not depend on a parser’s internal node address or storage layout. Counted strings preserve escaped zero bytes, and stream handling must not turn them into terminators.</p><h2 id=\"article-json-7\" tabindex=\"-1\">Streaming and implementation</h2><p>The streaming JsonDocument interface serves workloads where input or output is handled incrementally. Its API should be taken from the installed version rather than inferred from the convenience tree interface. The production JSON implementation is original Clyth, with yyjson used as an independent test oracle. Differential agreement on the tested inputs supports correctness; it does not establish that all JSON-consuming applications have identical performance.</p><p>Continue with <a href=\"#/docs/file-io\">Counted file I/O</a>.</p>",
      "keywords": "JSON Parse, inspect and serialize JSON through the compiler-owned native Clyth library.",
      "outline": [
        {
          "id": "article-json-1",
          "title": "Parse once, then work with the document"
        },
        {
          "id": "article-json-2",
          "title": "Tree interface"
        },
        {
          "id": "article-json-3",
          "title": "Counted input and streaming"
        },
        {
          "id": "article-json-4",
          "title": "Inspect an array without reparsing it"
        },
        {
          "id": "article-json-5",
          "title": "Understand the two examples"
        },
        {
          "id": "article-json-6",
          "title": "Malformed input, values and ownership"
        },
        {
          "id": "article-json-7",
          "title": "Streaming and implementation"
        }
      ]
    },
    {
      "slug": "language",
      "title": "Language guide",
      "section": "Language",
      "summary": "Start with a complete program, then choose the contract that describes its data.",
      "html": "<h2 id=\"article-language-1\" tabindex=\"-1\">How to learn the language</h2><p>Clyth looks familiar if you have written C-like code, but similarity of syntax is not permission to assume the same semantics. The most important difference is what a value means when it is assigned, passed to a function or stored in a collection. Learn simple expressions and scope first; then add ownership, views and transfers before moving on to concurrency or native libraries.</p><table><thead><tr><th>Concept</th><th>Guide</th><th>What to look for</th></tr></thead><tbody><tr><td>Declarations and flow</td><td><a href=\"#/docs/basics\">Basics</a></td><td>Entry point, scope, branches, loops and iteration.</td></tr><tr><td>Integer and byte types</td><td><a href=\"#/docs/types\">Types and conversions</a></td><td>Widths, casts, arithmetic and byte representation.</td></tr><tr><td>Counted text</td><td><a href=\"#/docs/strings\">Strings</a></td><td>Copying, slices, embedded zero bytes and encoding.</td></tr><tr><td>Function calls</td><td><a href=\"#/docs/functions\">Functions</a></td><td>Argument contracts and returning borrowed values.</td></tr><tr><td>Structs</td><td><a href=\"#/docs/structs\">Structs and protocols</a></td><td>Construction, independent copies, cleanup and generic specialization.</td></tr><tr><td>Collections</td><td><a href=\"#/docs/collections\">Collections</a></td><td>Choose an operation with the intended lifetime behavior.</td></tr><tr><td>Lifetime rules</td><td><a href=\"#/docs/ownership\">Ownership</a></td><td>Copy, view, transfer, invalidation and commit points.</td></tr><tr><td>Failures</td><td><a href=\"#/docs/faults\">Exceptions</a></td><td>Cleanup on unsuccessful paths.</td></tr><tr><td>Concurrent work</td><td><a href=\"#/docs/concurrency\">Clythroutines</a></td><td>Arguments, completion ownership and safe loans.</td></tr></tbody></table><h2 id=\"article-language-2\" tabindex=\"-1\">A few things to avoid bringing over from C or C++</h2><p>Ordinary source does not expose arbitrary owning raw pointers or manual malloc/free. A managed object is constructed with <code>new</code> but that expression does not force heap placement. A <code>view&lt;T&gt;</code> is not a second owner and does not extend the lifetime of its backing. The qualified public subset does not include general floating-point expressions, enum/switch dispatch, or three-clause C-style for loops; use the documented operations, rather than an older draft or editor grammar, to determine what is supported.</p><h2 id=\"article-language-3\" tabindex=\"-1\">Read the result, not just the syntax</h2><p>Each runnable example explains its expected observable result. The compiler may choose different placement or eliminate an operation as long as the result and applicable effects are preserved. If a program is rejected, inspect the reported source location and the associated lifetime or type contract. A lack of implementation support for a complex case is not permission to bypass the checker.</p><p>Continue with <a href=\"#/docs/basics\">your first language lesson</a>.</p>",
      "keywords": "language syntax types functions views generics",
      "outline": [
        {
          "id": "article-language-1",
          "title": "How to learn the language"
        },
        {
          "id": "article-language-2",
          "title": "A few things to avoid bringing over from C or C++"
        },
        {
          "id": "article-language-3",
          "title": "Read the result, not just the syntax"
        }
      ]
    },
    {
      "slug": "mecc",
      "title": "Historical ownership architectures",
      "section": "Historical",
      "summary": "Historical ownership terminology and its relationship to the released LAEC-OG engine.",
      "html": "<h2 id=\"article-mecc-1\" tabindex=\"-1\">The estate experiments</h2><p>MECC and MECC-OG are historical names for earlier ownership approaches, not current runtime switches or user-facing APIs. Estate-oriented experiments explored how allocations could remain reachable and how ownership might move or be promoted across containers. They helped define the requirements for deterministic cleanup, alias validity, exceptional exits and native resource pairing.</p><h2 id=\"article-mecc-2\" tabindex=\"-1\">What is current and what is historical</h2><p>The pre-amendment LAEC-OG discovery experiments tried to solve ownership across a more permissive pointer language. The released LAEC-OG verifies explicit value ownership, copy contracts, typed views and transfers. The same acronym therefore appears in historical records and the current implementation, but the underlying source contract and proof problem changed. Clyth V1.0.0 has no general dynamic estate or reference-counted ownership fallback.</p><p>For a detailed account of the change, see <a href=\"#/docs/ownership-redesign-history\">the ownership redesign</a>. For practical rules, see <a href=\"#/docs/ownership\">the current ownership guide</a>. The archived PDFs remain available for historical comparison.</p>",
      "keywords": "mecc og ownership graph ec socket entity estate mecc 1 reference counting historical",
      "outline": [
        {
          "id": "article-mecc-1",
          "title": "The estate experiments"
        },
        {
          "id": "article-mecc-2",
          "title": "What is current and what is historical"
        }
      ]
    },
    {
      "slug": "modules",
      "title": "Source modules and imports",
      "section": "Runtime",
      "summary": "Build a local module or use the compiler’s automatic integration of locked source packages.",
      "html": "<h2 id=\"article-modules-1\" tabindex=\"-1\">What a module is</h2><p>A module groups Clyth declarations under an import identity. It can be a single source file or an ordered source directory with sources.txt. The compiled .cmod archive supplies a typed interface, native object and binding metadata; its companion license file carries applicable notices. The compiler checks module identity, target compatibility and the dependencies required by the interface before building a client.</p><h2 id=\"article-modules-2\" tabindex=\"-1\">Build a local module without a registry</h2><p>Make an empty project directory. Save the first listing as meter.clyth. It contains a function that belongs to the module, not a program entry point.</p><pre data-check=\"module:meter\"><code>int32 reading() { return 42; }</code></pre><p>Save the next listing as main.clyth. The unquoted import names the module identity. The client can call its public function once the compiler is given a matching module binding.</p><pre data-check=\"client:meter\"><code>import meter\nint32 main() { return reading() - 42; }</code></pre><pre data-check=\"shell\"><code>clythc build-module meter.clyth --name meter -o meter.cmod\nclythc build main.clyth --module meter=meter.cmod -o reader\n./reader</code></pre><p>The first command creates meter.cmod and its notice companion. The second checks the client and binds its import to that archive. The executable returns zero because reading returns 42. Keep the generated notices with distributed outputs. No package manager or network connection is involved.</p><h2 id=\"article-modules-3\" tabindex=\"-1\">Use a locked source package instead</h2><p>For packages installed through clythp, the normal application build now discovers clyth.lock and the .clythp installation in the project. It verifies the local source and notice bytes, resolves the installed import closure and builds transitive modules in dependency order. You do not need to manually construct --module arguments for an ordinarily installed dependency. The lock still records the exact versions and archive hashes; it is not a list of libraries to fetch during the compiler invocation.</p><pre data-check=\"shell\"><code>clythp lock web@0.1.1\nclythp sync clyth.lock\n# After saving a program that imports web:\nclythc build main.clyth -o app</code></pre><p>For a complete web program and the appropriate server commands, see <a href=\"#/docs/https\">HTTP services</a>. For registry configuration and offline verification, see <a href=\"#/docs/package-manager\">the package manager guide</a>.</p><h2 id=\"article-modules-4\" tabindex=\"-1\">Keep module identity separate from repository names</h2><p>The repository clyth-h2o distributes the package and module h2wire. The repository clyth-http distributes web. These are deliberately distinct names: the public package identity belongs to the source metadata, not to the location where it is hosted. Import using the declared module name rather than a guessed repository name.</p><h2 id=\"article-modules-5\" tabindex=\"-1\">Build manually when you need explicit control</h2><p>Download the exact versioned source archive and notice companion from the package’s release, inspect its sources.txt, and compile locally with clythc build-module. Bind each transitive prerequisite before the dependent module and retain its notice file. Consult the individual package repository for its declared dependencies and native link inputs. This remains a useful offline option and does not require duplicating the optional packages inside the compiler source repository.</p><h2 id=\"article-modules-6\" tabindex=\"-1\">Common failures</h2><table><thead><tr><th>Symptom</th><th>What to investigate</th></tr></thead><tbody><tr><td>Import cannot be resolved</td><td>Check the module identity, project lock, installation directory or explicit binding.</td></tr><tr><td>ABI mismatch</td><td>Rebuild from source using the SDK and target selected for the client.</td></tr><tr><td>Integrity or license notice mismatch</td><td>Obtain the exact pinned source and notice objects; do not bypass verification.</td></tr><tr><td>Missing native definition</td><td>Inspect the package’s declared native inputs and platform requirements.</td></tr></tbody></table>",
      "keywords": "Modules Use local source manifests and SDK-compatible module archives offline.",
      "outline": [
        {
          "id": "article-modules-1",
          "title": "What a module is"
        },
        {
          "id": "article-modules-2",
          "title": "Build a local module without a registry"
        },
        {
          "id": "article-modules-3",
          "title": "Use a locked source package instead"
        },
        {
          "id": "article-modules-4",
          "title": "Keep module identity separate from repository names"
        },
        {
          "id": "article-modules-5",
          "title": "Build manually when you need explicit control"
        },
        {
          "id": "article-modules-6",
          "title": "Common failures"
        }
      ]
    },
    {
      "slug": "overview",
      "title": "Clyth V1.0.0",
      "section": "Project",
      "summary": "A self-hosted native language with independent values, explicit views and deterministic cleanup.",
      "html": "<h2 id=\"article-overview-1\" tabindex=\"-1\">A language built around ordinary values</h2><p>A Clyth program is ahead-of-time compiled to native machine code. It uses familiar typed declarations, functions and structs, but its managed objects have a deliberately different contract from raw pointers. Assigning a copyable value gives you an independent value; a view lets you work with an existing object; a transfer changes its owner. These three operations give the compiler a concrete starting point for determining which resources must survive and which must be released.</p><h2 id=\"article-overview-2\" tabindex=\"-1\">Start with the installed SDK, not the compiler source</h2><p>If you want to write Clyth rather than develop the compiler, install the x86-64 Linux SDK. The RPM, DEB and portable archives contain the same production compiler and its required toolchain. No Go bootstrap, repository clone, or package registry is required to compile a local program.</p><table><thead><tr><th>What you want to do</th><th>Where to begin</th></tr></thead><tbody><tr><td><a href=\"#/docs/getting-started\">Write your first program</a></td><td>Install, compile, run and interpret a diagnostic.</td></tr><tr><td><a href=\"#/docs/language\">Learn the language</a></td><td>Types, control flow, functions, records and ownership.</td></tr><tr><td><a href=\"#/docs/package-manager\">Use an optional library</a></td><td>Install an exact source dependency from the public registry and build offline.</td></tr><tr><td><a href=\"#/docs/compiler-overview\">Understand what the compiler does</a></td><td>Kite, native lowering and the limits of optimization.</td></tr><tr><td><a href=\"#/docs/benchmarking\">Examine performance</a></td><td>Repeated measurements, hardware and original evidence.</td></tr><tr><td><a href=\"#/docs/development-history\">Read the development history</a></td><td>Why the architecture changed, including the limits of unrestricted ownership inference.</td></tr></tbody></table><h2 id=\"article-overview-3\" tabindex=\"-1\">What version 1.0.0 means</h2><p>The supported source contract is the current <a href=\"specifications/current/Clyth_V1.0.0_Language_Specification.pdf\">language specification</a>. The compiler, standard library, developer tools and optional packages have different responsibilities. The native compiler and its standard library are qualified together; independently versioned libraries such as web and raycore can evolve without redefining the language. CDB and native TLS remain experimental. See <a href=\"#/docs/status\">release status</a> for what is implemented and what is not.</p><h2 id=\"article-overview-4\" tabindex=\"-1\">How to read this documentation</h2><p>Complete examples have an <code>int32 main()</code> entry point unless the text identifies a reusable module or a service. A return of zero denotes success; nonzero return codes in the short verification programs identify a failed expectation. Code that deliberately does not compile is labeled as such. Examples that need optional packages say which version and where to obtain it. The specification defines the contract; diagrams and optimization explanations describe the implementation, not a promise about a particular machine instruction sequence.</p><p>Continue with <a href=\"#/docs/getting-started\">Getting started</a>.</p>",
      "keywords": "native self-hosted compiler language release",
      "outline": [
        {
          "id": "article-overview-1",
          "title": "A language built around ordinary values"
        },
        {
          "id": "article-overview-2",
          "title": "Start with the installed SDK, not the compiler source"
        },
        {
          "id": "article-overview-3",
          "title": "What version 1.0.0 means"
        },
        {
          "id": "article-overview-4",
          "title": "How to read this documentation"
        }
      ]
    },
    {
      "slug": "why-clyth",
      "title": "Why Clyth exists",
      "section": "Project",
      "summary": "Clyth aims to make source-level ownership understandable without making runtime performance pay for compiler-solvable obligations.",
      "html": "<h2 id=\"article-why-clyth-1\" tabindex=\"-1\">The problem I wanted to explore</h2><p>Systems programming often asks the programmer to solve two problems at once: describe what the program should do, and manage the storage and resource obligations that make the implementation correct. Clyth began as an exploration of how much of that second problem a native compiler could take on without changing what the first one means. The aim was not to replace every other systems language, but to explore a particular balance between readable source, deterministic resource use and efficient generated code.</p><h2 id=\"article-why-clyth-2\" tabindex=\"-1\">Why not make ownership completely implicit?</h2><p>Early versions tried exactly that. A compiler can infer surprisingly much from assignments, aliases and call graphs, but the cost grows when the same expression can represent an owning pointer, a borrowed pointer, or a conditional transfer. A larger solver is not automatically a better language. After repeated experiments, Clyth adopted a smaller set of source-level relationships: independent copies, explicit views and explicit transfers. Those relationships are understandable to the programmer and give the compiler evidence it can use locally and across supported calls.</p><table><thead><tr><th>Intent</th><th>What the reader can infer</th></tr></thead><tbody><tr><td>Copy</td><td>Later mutations of the copied value do not change the original.</td></tr><tr><td>View</td><td>The operation observes existing backing; it does not own destruction.</td></tr><tr><td>Transfer</td><td>The destination becomes responsible for the value after the operation commits.</td></tr></tbody></table><p>This is the important distinction from a garbage-collected design: reachability of an arbitrary reference does not itself extend an object’s lifetime. It is also distinct from reference-counted shared ownership. The compiler checks the supported ownership graph and emits cleanup. If it cannot prove a required safety obligation, it reports the problem rather than silently inserting a general-purpose ownership runtime.</p><h2 id=\"article-why-clyth-3\" tabindex=\"-1\">Where optimization fits</h2><p>Kite reasons about the typed operations before and during LLVM lowering. When a copy cannot be observed, an allocation does not escape, or a previously checked lookup is still valid, the generated native work may be reduced. These are conditional optimizations, not promises that a program using a particular syntax always allocates on the stack or has a particular instruction count.</p><h2 id=\"article-why-clyth-4\" tabindex=\"-1\">Performance as a constraint, not a slogan</h2><p>A major engineering test was whether a native port of an HTTP/2 server could reach C-class performance. The current campaign publishes matched H2O results, repeated operation measurements and separate framework observations. The investigation also revealed real weaknesses, including a custom-hash regression and a cold allocator cost. Those cases matter just as much as the successful results: they tell us whether an optimization is general, whether a library is robust, and whether a design trade-off is worthwhile.</p><h2 id=\"article-why-clyth-5\" tabindex=\"-1\">A language rather than a collection of bindings</h2><p>Where established permissively licensed implementations provide useful algorithms, Clyth ports or adapts them into native source and retains attribution. Musl, mimalloc and the pinned Zig/LLVM toolchain provide the low-level foundation. Optional higher-level packages evolve independently, and not every component is native or production-ready yet. The core language remains usable without the package manager or network access.</p><p>For the chronology behind these decisions, including the failed ownership-inference approaches, see <a href=\"#/docs/development-history\">Development history</a>. For the current rules, see <a href=\"#/docs/ownership\">Ownership, transfer and failure</a>.</p>",
      "keywords": "why clyth kite ir mecc og ownership graph c rust systems native memory safety",
      "outline": [
        {
          "id": "article-why-clyth-1",
          "title": "The problem I wanted to explore"
        },
        {
          "id": "article-why-clyth-2",
          "title": "Why not make ownership completely implicit?"
        },
        {
          "id": "article-why-clyth-3",
          "title": "Where optimization fits"
        },
        {
          "id": "article-why-clyth-4",
          "title": "Performance as a constraint, not a slogan"
        },
        {
          "id": "article-why-clyth-5",
          "title": "A language rather than a collection of bindings"
        }
      ]
    },
    {
      "slug": "ownership",
      "title": "Ownership, transfer and failure",
      "section": "Language",
      "summary": "Follow ownership through independent copies, borrowed views, container transfers and exceptional cleanup.",
      "html": "<h2 id=\"article-ownership-1\" tabindex=\"-1\">Begin with destruction responsibility</h2><p>There is exactly one owner responsible for an initialized managed allocation. The owner can be a local, a field, a collection element or a temporary whose cleanup belongs to the surrounding control flow. A view observes a live value or subobject but does not acquire the responsibility to destroy it. If the owner moves, a surviving view still refers to the same backing; if the backing is destroyed, that view cannot be used afterward.</p><table><thead><tr><th>Expression</th><th>Observable consequence</th></tr></thead><tbody><tr><td>T second = first</td><td>For a copyable owner, an independent logical value.</td></tr><tr><td>view&lt;T&gt; observed = first</td><td>Non-owning access to the same referent.</td></tr><tr><td>T second = first.transfer()</td><td>Moves destruction responsibility to second.</td></tr><tr><td>first = null</td><td>Discharges an initialized owner held by first; does not retarget existing views.</td></tr><tr><td>container.clear()</td><td>Destroys remaining owned elements; invalidates views into those destroyed values.</td></tr></tbody></table><h2 id=\"article-ownership-2\" tabindex=\"-1\">Work through copy and view</h2><pre data-check=\"run\"><code>int32 main() {\n    Vector&lt;int32&gt; original = [10];\n    Vector&lt;int32&gt; copy = original;\n    view&lt;Vector&lt;int32&gt;&gt; observed = original;\n    copy[0] = 20;\n    observed[0] = 30;\n    if (copy[0] != 20 || original[0] != 30) { return 1; }\n    return 0;\n}</code></pre><p>The copy remains independent even after a write through observed reaches original. A view is not necessarily immutable: the operation and its access contract determine permitted mutation. The two final values demonstrate the distinction.</p><h2 id=\"article-ownership-3\" tabindex=\"-1\">Copy or borrow</h2><p>A value copy preserves observable independence. A view follows the original allocation, including across a permitted transfer. Returning or storing a view requires proof that its backing lifetime covers later uses. LAEC-OG performs this checking during compilation. There is no dynamic ownership fallback.</p><h2 id=\"article-ownership-4\" tabindex=\"-1\">Two operations have two commit points</h2><p>In <code>dest.push(src.transfer(i))</code>, successful removal has already changed <code>src</code> before insertion starts. If insertion fails, the temporary owner is destroyed during unwinding. A named owner passed to a consuming insertion remains responsible for its value until the operation commits. Clearing a container destroys the elements that it still owns.</p><h2 id=\"article-ownership-5\" tabindex=\"-1\">Report a use after destruction</h2><p>This complete program is an intentional negative example. The compiler points to the use of <code>person</code> and identifies its creation and invalidation. Keeping the owner alive preserves aliasing. Creating an independent copy changes which object receives the later write.</p><pre data-check=\"reject:CLY2101\"><code>struct Person : Protocols(Copyable&lt;Person&gt;) {\n    string name;\n    Person deepCopy() {\n        Person other = new Person();\n        other.name = this.name;\n        return other;\n    }\n}\nint32 main() {\n    Vector&lt;Person&gt; people = new Vector&lt;Person&gt;();\n    people.push(new Person());\n    view&lt;Person&gt; person = people[0];\n    people.clear();\n    person.name = &quot;Alice&quot;;\n    return 0;\n}</code></pre><h2 id=\"article-ownership-6\" tabindex=\"-1\">Storage decisions</h2><p>The compiler may place a nonescaping descriptor in its frame, eliminate eligible allocations or choose stable backing for a value whose address escapes. Placing a descriptor on the stack proves nothing about where its separate backing storage was allocated. <a href=\"#/docs/compiler-overview\">Kite decisions and eligibility</a>.</p><h2 id=\"article-ownership-7\" tabindex=\"-1\">Read a failure as a relationship between lifetimes</h2><p>The rejected Person listing above is not an invalid syntax example. It creates a valid view, then destroys its referent by clearing the owning collection, and finally tries to use that view. The primary location identifies the attempted access; the related locations identify creation and invalidation. Moving the clear after the final use would keep aliasing, while taking an independent copy would deliberately change which object is observed. Those are different solutions, not interchangeable edits.</p><h2 id=\"article-ownership-8\" tabindex=\"-1\">Transfer across a successful operation</h2><pre data-check=\"run\"><code>struct Item { int32 number; }\nint32 main() {\n    Vector&lt;Item&gt; a = new Vector&lt;Item&gt;();\n    Vector&lt;Item&gt; b = new Vector&lt;Item&gt;();\n    Item original = new Item();\n    view&lt;Item&gt; observed = a.push(original);\n    b.push(a.transfer(0));\n    a.clear();\n    observed.number = 7;\n    return b[0].number - 7;\n}</code></pre><p>The view returned by the first push keeps observing the same object after it moves. The destination owns it, so clearing the now-empty source is harmless. The final access through the view changes the destination’s stored item. This is the reason transfer semantics and storage placement are distinct: the logical owner can change while backing identity is preserved.</p><h2 id=\"article-ownership-9\" tabindex=\"-1\">What happens when an operation fails?</h2><p>An allocation may fail before construction, a copy hook may raise, or a consuming operation may fail before publishing its value. Cleanup must reflect what actually initialized or committed. It cannot free a caller’s owner merely because a call was attempted. It also cannot restore a successful earlier transfer unless that rollback is an explicit operation. The <a href=\"#/docs/faults\">exceptions guide</a> walks through this boundary with a runnable example.</p><h2 id=\"article-ownership-10\" tabindex=\"-1\">When Kite cannot prove a relationship</h2><p>The public release supports a checked subset. Complex branch-dependent transfers, escaping views and unresolved effects may fail admission even when the programmer has a plausible argument that the code is safe. Do not bypass the diagnostic with an unsafe representation. Re-express the lifetime, keep the owner in a suitable scope, or use a supported transfer contract. The current compiler has no general runtime ownership fallback to make an otherwise unproved relationship acceptable.</p>",
      "keywords": "LAEC-OG deterministic cleanup transfer view lifetime CLY2101",
      "outline": [
        {
          "id": "article-ownership-1",
          "title": "Begin with destruction responsibility"
        },
        {
          "id": "article-ownership-2",
          "title": "Work through copy and view"
        },
        {
          "id": "article-ownership-3",
          "title": "Copy or borrow"
        },
        {
          "id": "article-ownership-4",
          "title": "Two operations have two commit points"
        },
        {
          "id": "article-ownership-5",
          "title": "Report a use after destruction"
        },
        {
          "id": "article-ownership-6",
          "title": "Storage decisions"
        },
        {
          "id": "article-ownership-7",
          "title": "Read a failure as a relationship between lifetimes"
        },
        {
          "id": "article-ownership-8",
          "title": "Transfer across a successful operation"
        },
        {
          "id": "article-ownership-9",
          "title": "What happens when an operation fails?"
        },
        {
          "id": "article-ownership-10",
          "title": "When Kite cannot prove a relationship"
        }
      ]
    },
    {
      "slug": "package-manager",
      "title": "Package management with clythp",
      "section": "Tooling",
      "summary": "Configure the public registry, resolve exact dependencies, verify source and notices, and rebuild offline.",
      "html": "<h2 id=\"article-package-manager-1\" tabindex=\"-1\">What clythp does — and what the compiler does</h2><p>The package manager discovers packages, resolves versions, downloads and verifies source archives and license companions, and selects an installed dependency closure. The compiler uses that local source and metadata to compile and link the application. It does not depend on a live registry to build an already installed project. You can also obtain and compile a package manually without installing clythp.</p><h2 id=\"article-package-manager-2\" tabindex=\"-1\">Configure the public registry</h2><p>The official catalog lives in <a href=\"https://github.com/mali5820k/clythp-public-registry\">mali5820k/clythp-public-registry</a>. Its JSON index points to exact named GitHub Release assets in independently maintained repositories. Save the following configuration to <code>~/.clythp.json</code>, or merge the source entry into an existing configuration. The example is a version-1 configuration, not a shell command.</p><pre data-check=\"json\"><code>{\n  &quot;schemaVersion&quot;: 1,\n  &quot;sources&quot;: [\n    {\n      &quot;index&quot;: &quot;https://raw.githubusercontent.com/mali5820k/clythp-public-registry/main/clyth-repo-store.json&quot;\n    }\n  ]\n}</code></pre><p>An explicit --registry option overrides the CLYTHP_REGISTRY environment variable and configuration file. Multiple configured indexes can supply different packages; duplicate name/version entries across indexes fail rather than silently selecting one publisher. The installed client uses its qualified OpenSSL HTTPS companion, not the experimental native TLS preview.</p><h2 id=\"article-package-manager-3\" tabindex=\"-1\">Install a dependency and build an application</h2><pre data-check=\"shell\"><code>mkdir -p hello-web\ncd hello-web\nclythp search web\nclythp lock web@0.1.1\nclythp sync clyth.lock\nclythp verify clyth.lock</code></pre><p>The search is for the package identifier web, not the repository name clyth-http. Lock resolves a compatible dependency closure and records each selected version, source locator and notice locator with the expected digests. Sync installs that exact closure into .clythp by default. If any download or integrity check fails, the previous valid installation is not replaced. The lock can be reused without asking the resolver to select new versions. The read-only verify command rechecks the installed source and notice objects and prints the verified release directory.</p><p>Save the complete Greeting example from <a href=\"#/docs/https\">the HTTP guide</a> to main.clyth, then build it:</p><pre data-check=\"shell\"><code>clythc build main.clyth -o app</code></pre><p>The compiler discovers clyth.lock and the installed .clythp closure. It verifies the local source and notices and compiles the needed transitive modules automatically. The native executable can be run without consulting the registry. Follow the HTTP guide to launch and test it; the process is a server rather than a short-lived console program.</p><h2 id=\"article-package-manager-4\" tabindex=\"-1\">How a package is located on GitHub</h2><p>The registry is the discovery catalog. For example, web 0.1.1 is a package release in the clyth-http repository, not a request to download the current main branch. The catalog identifies the archive and license companion by their exact URLs and BLAKE2b-256 digests. The named source ZIP is not GitHub’s automatically generated Source code archive.</p><p>A release-tag asset has a URL of the form <code>https://github.com/mali5820k/clyth-http/releases/download/v0.1.1/web-0.1.1.zip</code>. The companion is named web-0.1.1.licenses.json. Resolve from the index, not from that naming convention; other packages can use different repository and module names. The repository’s README describes its supported build and runtime profile.</p><h2 id=\"article-package-manager-5\" tabindex=\"-1\">Exact versions, ranges and reproducibility</h2><table><thead><tr><th>Requirement</th><th>Meaning</th></tr></thead><tbody><tr><td>web@0.1.1</td><td>Select exactly 0.1.1.</td></tr><tr><td>web@~0.1.0</td><td>Compatible numeric releases from 0.1.0 below 0.2.0.</td></tr><tr><td>web@^0.1.0</td><td>Compatible numeric releases from 0.1.0 below 0.2.0.</td></tr><tr><td>web@^1.2.3</td><td>Versions from 1.2.3 below 2.0.0.</td></tr></tbody></table><p>The resolver tries compatible versions in descending numeric order and can backtrack when a transitive requirement conflicts. Each package identity has one selected version in an application closure. Resolving a new lock can select a newer compatible release. Syncing an existing lock does not. Keep the project lock with the application and retain a trusted copy of the corresponding objects when long-term offline reproducibility matters.</p><h2 id=\"article-package-manager-6\" tabindex=\"-1\">Understand an unsuccessful installation</h2><pre data-check=\"shell\"><code>clythp lock does-not-exist@1.0.0 -o missing.lock</code></pre><p>An absent package or version must fail; there should be no usable successful lock for this request. A dependency conflict, invalid archive or mismatching notice digest likewise prevents installation. Do not fix these errors by deleting integrity checks or substituting an automatically generated GitHub source ZIP: the expected bytes refer to the publisher’s named release asset. Use the original release or generate an intentionally updated version and lock.</p><h2 id=\"article-package-manager-7\" tabindex=\"-1\">Rebuild offline</h2><pre data-check=\"shell\"><code>clythp --offline sync clyth.lock --dest .clythp\nclythc build main.clyth -o app</code></pre><p>With the exact source closure already installed, verification and compilation can proceed without the remote registry. To move the project to another machine, preserve the lock and either the matching installed closure or the source and notice objects in a local registry mirror. An empty machine cannot recover missing bytes from a lock alone. The separate complete offline ecosystem archive is an alternative to individual remote downloads; obtain the matching archive and manifest from the compiler release.</p><h2 id=\"article-package-manager-8\" tabindex=\"-1\">Find the official packages</h2><table><thead><tr><th>Package identity</th><th>Repository</th><th>Use</th></tr></thead><tbody><tr><td>h2wire</td><td><a href=\"https://github.com/mali5820k/clyth-h2o\">clyth-h2o</a></td><td>HTTP/2 protocol engine</td></tr><tr><td>web</td><td><a href=\"https://github.com/mali5820k/clyth-http\">clyth-http</a></td><td>HTTP application framework</td></tr><tr><td>digest / sha256</td><td><a href=\"https://github.com/mali5820k/clyth-digest\">digest</a> / <a href=\"https://github.com/mali5820k/clyth-sha256\">sha256</a></td><td>Public-data digests</td></tr><tr><td>aesgcm / p256 / x25519 / x509</td><td><a href=\"https://github.com/mali5820k/clythp-public-registry\">Registry</a></td><td>Individual cryptographic and certificate components</td></tr><tr><td>tlsclient / tlsserver / tlsio / tlskeys / tlsrecords</td><td><a href=\"https://github.com/mali5820k/clythp-public-registry\">Registry</a></td><td>Experimental TLS components</td></tr><tr><td>raycore / graphics / gui</td><td><a href=\"https://github.com/mali5820k/clyth-raycore\">raycore</a> / <a href=\"https://github.com/mali5820k/clyth-graphics\">graphics</a> / <a href=\"https://github.com/mali5820k/clyth-gui\">gui</a></td><td>CPU graphics operations, rendering and reusable controls</td></tr><tr><td>serial</td><td><a href=\"https://github.com/mali5820k/clyth-serial\">clyth-serial</a></td><td>Experimental serial I/O</td></tr><tr><td>cdb / cdb_cli / cdb_gui / cdb_fingerprint</td><td><a href=\"https://github.com/mali5820k/clyth-cdb\">clyth-cdb</a> and related repositories</td><td>Experimental debugging engine, frontends and demonstration</td></tr></tbody></table><p>The registry is authoritative for the currently available versions and dependency closure; this table describes the release ecosystem rather than maintaining another independent version catalog. Native service helpers and the supplemental TLS preview have their own release assets and installation instructions. They are not all ordinary source packages that can be installed by guessing an identifier.</p><h2 id=\"article-package-manager-9\" tabindex=\"-1\">Publish a package and register it</h2><p>A source package contains an ordered sources.txt, its source files, package.json and the applicable original license material. A package with multiple upstream components supplies the structured notice bundle required by clythp. Build the named deterministic archive and notice companion, publish those bytes under an exact release tag, and submit a reviewed registry change containing the identities, URLs, dependencies and integrity digests. Do not replace the bytes of a published version after users have locked it. Publish a new version instead.</p><p>Follow the <a href=\"https://github.com/mali5820k/clythp-public-registry\">registry contribution instructions</a> and the relevant repository’s source and release instructions. Maintainers can stage the exact releases locally before changing the public index. The registry describes optional packages; it is not the source of the compiler-owned standard library.</p><h2 id=\"article-package-manager-10\" tabindex=\"-1\">Trust and limits</h2><p>An integrity digest detects a difference from the expected bytes. It does not prove that a package is benign or that the first registry index was trustworthy. Obtain the index or lock through a trusted channel and inspect unfamiliar source. Registry signing, private authentication and language-aware security scanning are future capabilities. The native TLS preview has separate security qualification limits. See <a href=\"#/docs/third-party\">Licensing and implementation provenance</a> for the notice propagation model.</p>",
      "keywords": "clythp 0.3 registry install mirror GitHub releases BLAKE2b offline notices",
      "outline": [
        {
          "id": "article-package-manager-1",
          "title": "What clythp does — and what the compiler does"
        },
        {
          "id": "article-package-manager-2",
          "title": "Configure the public registry"
        },
        {
          "id": "article-package-manager-3",
          "title": "Install a dependency and build an application"
        },
        {
          "id": "article-package-manager-4",
          "title": "How a package is located on GitHub"
        },
        {
          "id": "article-package-manager-5",
          "title": "Exact versions, ranges and reproducibility"
        },
        {
          "id": "article-package-manager-6",
          "title": "Understand an unsuccessful installation"
        },
        {
          "id": "article-package-manager-7",
          "title": "Rebuild offline"
        },
        {
          "id": "article-package-manager-8",
          "title": "Find the official packages"
        },
        {
          "id": "article-package-manager-9",
          "title": "Publish a package and register it"
        },
        {
          "id": "article-package-manager-10",
          "title": "Trust and limits"
        }
      ]
    },
    {
      "slug": "pointers",
      "title": "Views and trusted native pointers",
      "section": "Language",
      "summary": "Deterministic value ownership and lifetime validation are compile-time responsibilities for ordinary Clyth programs.",
      "html": "<p>See <a href=\"#/docs/ownership\">Ownership and lifetime</a> for the current reference.</p>",
      "keywords": "",
      "redirect": "ownership"
    },
    {
      "slug": "roadmap",
      "title": "Release and post-V1 roadmap",
      "section": "Project",
      "summary": "Read the qualification record alongside the source-language contract.",
      "html": "<p>See <a href=\"#/docs/status\">Release status and implementation limits</a>.</p>",
      "keywords": "",
      "redirect": "status"
    },
    {
      "slug": "runtime",
      "title": "Runtime, allocation and operating system",
      "section": "Runtime",
      "summary": "Where a generated application allocates, releases and calls the OS.",
      "html": "<h2 id=\"article-runtime-1\" tabindex=\"-1\">Separate storage, ownership and the operating system</h2><p>The compiler decides which source-level owner carries a destruction obligation. The native runtime provides the mechanisms needed to realize it: memory allocation, file and socket operations, threads and trusted interfaces. Those mechanisms are not a garbage collector and do not decide that an arbitrary view should become an owner. Keeping this boundary small helps the compiler eliminate unnecessary ownership work.</p><h2 id=\"article-runtime-2\" tabindex=\"-1\">Physical placement</h2><p>A managed owner can occupy stable native storage. Its descriptor and backing allocation may have different lifetimes and physical locations. The optimizer may place an eligible descriptor on a frame or eliminate a copy once it has established that identity, effects and cleanup remain correct.</p><h2 id=\"article-runtime-3\" tabindex=\"-1\">What ships in an executable</h2><p>The x86-64 Linux target uses musl for the libc/POSIX interface and statically links the qualified mimalloc provider. The SDK links the native platform, standard library and allocator objects. Thread-backed routines call pthreads. There is no general runtime ownership registry. Archive binding and linker elimination determine which native application code remains.</p><h2 id=\"article-runtime-4\" tabindex=\"-1\">Release the right resource</h2><p>Some foreign handles need their provider-specific release call, even on an exceptional exit. Transferring an owner carries that obligation. A file stream can use an explicit close to report an error. Automatic disposal releases a remaining handle during cleanup. <a href=\"#/docs/abi\">Native ownership contracts</a>.</p><h2 id=\"article-runtime-5\" tabindex=\"-1\">A small descriptor can refer to a large allocation</h2><p>Consider a Vector created in a local function. Its scalar descriptor can describe a length and backing storage, and the backing can contain an arbitrarily large collection of values. The compiler might prove that the descriptor never escapes and place it on the stack. That does not imply that a dynamically sized payload is on the stack. Similarly, a value being constructed with new does not require that the descriptor itself be a heap allocation. The owner must preserve the backing and its cleanup obligation regardless of their physical locations.</p><h2 id=\"article-runtime-6\" tabindex=\"-1\">Why allocator measurements can differ from collection measurements</h2><p>The release allocator is mimalloc. Allocation latency depends on size, previous activity, page commitment and host policy. The final Vector investigation observed a first-use reallocation faulting in a transparent huge page on the benchmark machine. Warmed growth was substantially faster with mimalloc; proposed changes to improve that cold path regressed other workloads. These are allocator and system trade-offs, not new language semantics. The benchmark guide keeps cold and warm measurements separate.</p><h2 id=\"article-runtime-7\" tabindex=\"-1\">Foreign resources and normal cleanup</h2><p>A socket, file, device handle or allocation returned by another provider may have a specific release contract. Returning a raw native address does not imply it can be released by the general allocator. The trusted adapter records the pairing and the compiler follows the owner through successful transfers and exceptional exits. The ordinary application uses the Clyth-facing abstraction.</p><p>Continue with <a href=\"#/docs/abi\">Native ABI and trusted resources</a>.</p>",
      "keywords": "musl mimalloc 3.7.1 native ABI pthread memory storage",
      "outline": [
        {
          "id": "article-runtime-1",
          "title": "Separate storage, ownership and the operating system"
        },
        {
          "id": "article-runtime-2",
          "title": "Physical placement"
        },
        {
          "id": "article-runtime-3",
          "title": "What ships in an executable"
        },
        {
          "id": "article-runtime-4",
          "title": "Release the right resource"
        },
        {
          "id": "article-runtime-5",
          "title": "A small descriptor can refer to a large allocation"
        },
        {
          "id": "article-runtime-6",
          "title": "Why allocator measurements can differ from collection measurements"
        },
        {
          "id": "article-runtime-7",
          "title": "Foreign resources and normal cleanup"
        }
      ]
    },
    {
      "slug": "standard-library",
      "title": "Standard library and runtime surface",
      "section": "Standard Library",
      "summary": "The prelude and its native implementation are bundled with the compiler.",
      "html": "<h2 id=\"article-standard-library-1\" tabindex=\"-1\">The standard library is a version-matched part of the SDK</h2><p>Core language identities and the standard library are supplied with the compiler. You can compile and run a program that uses ordinary collections, counted strings, JSON, file I/O and supported routines without installing optional packages. The compiler-owned prelude is visible to source checking; an ordinary project cannot replace its intrinsic identities by publishing a same-named module.</p><h2 id=\"article-standard-library-2\" tabindex=\"-1\">Facilities</h2><p>The prelude includes counted strings, generic collections, filesystem and thread facilities, networking primitives and native JSON. The implementation manifest is <code>stdlib/sources.txt</code>. Built-ins are version-matched to the compiler.</p><h2 id=\"article-standard-library-3\" tabindex=\"-1\">Distribution</h2><p>Optional modules can be built from the installed locked closure or explicit local bindings, with their own license metadata. Builds do not depend on the CC, STC or M*LIB C container implementations. Their reference sources and applicable attribution have separate roles.</p><h2 id=\"article-standard-library-4\" tabindex=\"-1\">Choose a facility</h2><p>Use <a href=\"#/docs/collections\">native containers and sorting</a> for storage, <a href=\"#/docs/strings\">counted strings</a> for byte-safe text and <a href=\"#/docs/json\">JSON</a> for parsing and writing. <a href=\"#/docs/file-io\">File I/O</a> works with counted buffers. The networking prelude exposes native socket primitives. A higher-level HTTP engine is a separate module with its own source and notices. Local module installation does not replace the prelude embedded in a released SDK.</p><h2 id=\"article-standard-library-5\" tabindex=\"-1\">Desktop controls in an optional package</h2><p>The experimental <code>gui</code> module provides labels, buttons, row layout, explicit rectangles, themes and button events. The Clyth application owns its state. A presenter process renders submitted frames with raygui and raylib and returns the activated control ID. Paged selections clamp to available rows and reveal the active item. CDB uses the same API to navigate a timeline, inspect local values and follow an object’s lifetime.</p><p>The supplied example built with the public SDK and registered a click on an Alpine x86-64 musl Xvfb display using Mesa llvmpipe. The presenter requires compatible SDL2 and graphics-driver libraries. The verified setup and notices are in <a href=\"https://github.com/mali5820k/clyth-gui\">clyth-gui repository README</a>. Physical displays, native Wayland and GPU drivers still need qualification.</p><h2 id=\"article-standard-library-6\" tabindex=\"-1\">Draw a display-independent image</h2><p>The separate <code>raycore@0.1.0</code> package implements selected raylib 5.5 and raygui 4.0 operations in native Clyth. <code>RayCanvas</code> owns pixels, <code>RayBitmapFont</code> draws its 224 bitmap glyphs, and hit tests use logical pixel coordinates. Its specimen writes a P6 image to stdout without a display server. The installed CDB workbench continues to use its qualified window presenter for font rendering, window events and the graphics driver.</p><h2 id=\"article-standard-library-7\" tabindex=\"-1\">Managing secret bytes</h2><p><code>SecretBytes</code> owns a fixed-length buffer with checked byte reads and writes. Its <code>erase()</code> method overwrites that buffer before continued use. Destruction also erases before releasing the allocation. The native erasure remains present after LLVM optimization and in target machine code. <code>randomize()</code> fills the buffer from the operating system and erases on an entropy failure. Copies exported by the caller, machine registers and compiler spill slots have separate lifetimes. Keeping key material in ordinary strings would create additional owners outside this guarantee.</p><pre data-check=\"run\"><code>int32 main() {\n    SecretBytes secret = new SecretBytes(8);\n    secret.set(3, cast&lt;uint8&gt;(99));\n    secret.erase();\n    if (secret.get(3) != 0) { return 1; }\n    return 0;\n}</code></pre><h2 id=\"article-standard-library-8\" tabindex=\"-1\">What the secret-buffer checks observe</h2><p>For the selected x86-64 musl executable, four public X25519 scalar fixtures produced the same taken-block sequence in the shared-secret and swap functions. The record authenticator followed the same measured block sequence for each of the 16 possible one-byte tag mismatch positions at fixed length. Rejected records erased the owned key and IV while retained. These checks cover the measured functions and inputs. They leave timing, cache behavior, memory-address traces, other processors and register or spill erasure unmeasured.</p><h2 id=\"article-standard-library-9\" tabindex=\"-1\">Choose between the prelude and an optional package</h2><table><thead><tr><th>Need</th><th>Start here</th></tr></thead><tbody><tr><td>Store or sort values</td><td><a href=\"#/docs/collections\">Native collections and sorting</a></td></tr><tr><td>Process counted text</td><td><a href=\"#/docs/strings\">Strings and characters</a></td></tr><tr><td>Read structured data</td><td><a href=\"#/docs/json\">Native JSON</a></td></tr><tr><td>Work with files and byte streams</td><td><a href=\"#/docs/file-io\">File I/O</a></td></tr><tr><td>Launch typed workers</td><td><a href=\"#/docs/concurrency\">Clythroutines</a></td></tr><tr><td>Build a network service</td><td><a href=\"#/docs/https\">Optional HTTP and TLS packages</a></td></tr><tr><td>Render a UI or image</td><td>Install the gui or raycore package; the display stack is a distinct dependency.</td></tr><tr><td>Resolve optional modules</td><td><a href=\"#/docs/package-manager\">clythp</a></td></tr></tbody></table><h2 id=\"article-standard-library-10\" tabindex=\"-1\">The secret-buffer example, explained</h2><p>The SecretBytes listing creates eight bytes, writes a known value into one position, erases the owned backing and reads the selected byte to verify the resulting value. A compiler must not remove erasure just because the data will never again be read. The erasure contract is opt-in and is not imposed on ordinary String or Vector cleanup. Moving bytes into an ordinary copied buffer, a machine register or a spill slot creates another storage lifetime that this single buffer cannot erase. That is why the API is useful but not a blanket side-channel or memory-clearing guarantee.</p><h2 id=\"article-standard-library-11\" tabindex=\"-1\">Why libraries do not all belong in the prelude</h2><p>A library that needs its own release cycle, protocol support or external providers should not force a compiler update for every change. The official registry contains independently versioned source packages and their attribution. The SDK retains the dependencies needed for its installed tools; optional application libraries need not be copied into the compiler checkout. The package release determines its actual API, native dependencies and maturity.</p><p>Continue with <a href=\"#/docs/package-manager\">Installing optional source packages</a>.</p>",
      "keywords": "Standard library and runtime surface The prelude and its native implementation are bundled with the compiler.",
      "outline": [
        {
          "id": "article-standard-library-1",
          "title": "The standard library is a version-matched part of the SDK"
        },
        {
          "id": "article-standard-library-2",
          "title": "Facilities"
        },
        {
          "id": "article-standard-library-3",
          "title": "Distribution"
        },
        {
          "id": "article-standard-library-4",
          "title": "Choose a facility"
        },
        {
          "id": "article-standard-library-5",
          "title": "Desktop controls in an optional package"
        },
        {
          "id": "article-standard-library-6",
          "title": "Draw a display-independent image"
        },
        {
          "id": "article-standard-library-7",
          "title": "Managing secret bytes"
        },
        {
          "id": "article-standard-library-8",
          "title": "What the secret-buffer checks observe"
        },
        {
          "id": "article-standard-library-9",
          "title": "Choose between the prelude and an optional package"
        },
        {
          "id": "article-standard-library-10",
          "title": "The secret-buffer example, explained"
        },
        {
          "id": "article-standard-library-11",
          "title": "Why libraries do not all belong in the prelude"
        }
      ]
    },
    {
      "slug": "status",
      "title": "Release status and implementation limits",
      "section": "Project",
      "summary": "Read the qualification record alongside the source-language contract.",
      "html": "<h2 id=\"article-status-1\" tabindex=\"-1\">Release scope</h2><p>Clyth V1.0.0 SDK revision 7 is the qualified x86-64 Linux compiler release. The self-hosted frontend, compiler-owned standard library, native backend and packaged tools have specific verification receipts. The independently versioned ecosystem has separate implementation and qualification boundaries. A working example of one component does not establish the maturity of every component that uses it.</p><table><thead><tr><th>Component</th><th>Release boundary</th></tr></thead><tbody><tr><td>Compiler and standard library</td><td>Qualified production native pipeline; static ownership checking; selected optimizations.</td></tr><tr><td>RPM, DEB, portable and source SDK</td><td>Reproducible artifacts; installation, upgrade and removal tested on the stated Linux hosts.</td></tr><tr><td>clythp and source modules</td><td>Exact source/notice resolution, staged HTTPS and offline installation; locked automatic module compilation.</td></tr><tr><td>web@0.1.1</td><td>Persistent plaintext HTTP/1.1, prior-knowledge HTTP/2 through the appropriate path; documented limits.</td></tr><tr><td>CDB</td><td>Experimental recorded semantic inspection and separate GDB-backed native debugging.</td></tr><tr><td>Native TLS preview</td><td>Experimental; qualified OpenSSL fallbacks retained; independent security review outstanding.</td></tr><tr><td>GUI / raycore</td><td>Selected graphical functionality; platform and rendering boundaries; not a complete native raylib replacement.</td></tr><tr><td>Serial</td><td>Pseudo-terminal and emulated AArch64 tests; physical UART and board qualification outstanding.</td></tr><tr><td>ThinLTO</td><td>Experimental; not the production linking strategy.</td></tr></tbody></table><h2 id=\"article-status-2\" tabindex=\"-1\">What source programs may assume</h2><p>The current specification defines copy, view, transfer, construction, cleanup and supported language operations. The release checks required proofs statically and can reject complex cases that fall outside the admitted profile. No general dynamic ownership registry or reference-counted fallback is available. Ordinary source does not have arbitrary raw-pointer ownership, a general reflection ABI, arbitrary native callbacks or public floating-point expressions.</p><h2 id=\"article-status-3\" tabindex=\"-1\">Diagnostics and tooling limitations</h2><p>The checker may stop at the first failed semantic contract, even though syntactic recovery can report independent delimiter errors. Editor navigation and completion may be incomplete for unfinished or ambiguous expressions. CDB requires explicit semantic instrumentation for ownership observations; it is not automatic reverse machine execution. The native GUI and debugger have their own display and platform requirements.</p><h2 id=\"article-status-4\" tabindex=\"-1\">What release evidence establishes</h2><p>The revision 7 source-only bootstrap and Stage 2/3 comparisons, focused ownership and allocation-failure tests, package verification and HTTP wire checks establish the tested behavior of the released artifacts. The definitive campaign contains repeated operation and HTTP measurements plus separately identified short observations. It is not a promise of superiority on every machine, input or workload. The <a href=\"#/docs/benchmarking\">benchmark page</a> exposes the measurements and limitations rather than mixing distinct profiles.</p><h2 id=\"article-status-5\" tabindex=\"-1\">Where to report a problem</h2><p>For compiler problems, retain the exact source, compiler identity, diagnostic or native result and reproduction commands. For an optional package problem, report the package version and lock to its repository. For a ported upstream algorithm, direct Clyth-specific issues to the Clyth repository rather than its original upstream maintainers. See <a href=\"#/docs/third-party\">implementation provenance</a> and <a href=\"#/docs/distribution\">distribution and audit</a>.</p>",
      "keywords": "status qualification release conformance limitations",
      "outline": [
        {
          "id": "article-status-1",
          "title": "Release scope"
        },
        {
          "id": "article-status-2",
          "title": "What source programs may assume"
        },
        {
          "id": "article-status-3",
          "title": "Diagnostics and tooling limitations"
        },
        {
          "id": "article-status-4",
          "title": "What release evidence establishes"
        },
        {
          "id": "article-status-5",
          "title": "Where to report a problem"
        }
      ]
    },
    {
      "slug": "strings",
      "title": "Strings and characters",
      "section": "Language",
      "summary": "Counted strings support embedded NULs and independent owning slices.",
      "html": "<h2 id=\"article-strings-1\" tabindex=\"-1\">A string is a value, not a pointer to a terminator</h2><p>Consider a file containing the three bytes A, zero, B. A C API that expects a zero-terminated string might see only A. Clyth’s counted string retains all three bytes. Its logical length is the byte count, not the position of a terminator, and an owning copy has its own observable value. This is useful when handling JSON escapes, file data and network messages as well as ordinary text.</p><h2 id=\"article-strings-2\" tabindex=\"-1\">Ownership</h2><p>An owning copy has independent value behavior. A proven local copy may use inline storage. Escaping values, a native boundary, or a live view can require a different representation. Short-string eligibility does not establish a universal inline ABI.</p><h2 id=\"article-strings-3\" tabindex=\"-1\">Search and memory operations</h2><p>Search and slices respect byte counts. Constant literal rows may expose a fixed needle directly; other searches retain general counted matching. Trusted byte kernels include StringZilla-derived operations. A native API that consumes a zero-terminated string has a distinct contract.</p><h2 id=\"article-strings-4\" tabindex=\"-1\">Use byte counts at API boundaries</h2><p>The middle byte of the input below is zero. The slice owns two bytes, remains writable and has its own value after mutation. The <code>in</code> operator matches the counted needle against the original string. A C API expecting a terminator must be handled by an adapter with an explicit embedded-zero policy.</p><pre data-check=\"run\"><code>int32 main() {\n    string original = &quot;a\\0b&quot;;\n    string tail = original.slice(1, 2);\n    tail[1] = &#x27;x&#x27;;\n    if (tail != &quot;\\0x&quot; || original != &quot;a\\0b&quot;) { return 1; }\n    if (!(&quot;\\0b&quot; in original)) { return 2; }\n    return 0;\n}</code></pre><h2 id=\"article-strings-5\" tabindex=\"-1\">Copying versus accessing an existing string</h2><p>A substring returned as an owning slice can be mutated independently of its source. Indexing a writable string accesses that value’s bytes. A view or a supported projection may observe an existing value instead. The optimizer can avoid a physical copy only if the result remains indistinguishable from the specified independent value; mutating one string must never unexpectedly alter another independent string.</p><table><thead><tr><th>Operation</th><th>How to reason about it</th></tr></thead><tbody><tr><td>length</td><td>Count the bytes, including embedded zero bytes.</td></tr><tr><td>Equality</td><td>Compare counted content, not native addresses.</td></tr><tr><td>slice(offset, count)</td><td>Select the requested interval and return an owning value.</td></tr><tr><td>in</td><td>Check whether the counted needle occurs in the receiver.</td></tr><tr><td>ASCII case conversion</td><td>Transform eligible ASCII bytes; not Unicode normalization.</td></tr></tbody></table><h2 id=\"article-strings-6\" tabindex=\"-1\">UTF-8 and external APIs</h2><p>A UTF-8 character may occupy several bytes. A byte slice need not begin or end at a code-point boundary. Do not describe byte length as a character count in an application that requires Unicode-aware indexing. Similarly, do not pass counted bytes to a native interface that expects a terminator without deciding whether embedded zeros are permitted and how the buffer stays live.</p><p>The short-string representation and literal optimization are implementation choices. Code should depend on byte values and lifetime, not on a particular inline-storage threshold.</p><p>Continue with <a href=\"#/docs/file-io\">Reading and writing counted bytes</a>.</p>",
      "keywords": "Strings and characters Counted strings support embedded NULs and independent owning slices.",
      "outline": [
        {
          "id": "article-strings-1",
          "title": "A string is a value, not a pointer to a terminator"
        },
        {
          "id": "article-strings-2",
          "title": "Ownership"
        },
        {
          "id": "article-strings-3",
          "title": "Search and memory operations"
        },
        {
          "id": "article-strings-4",
          "title": "Use byte counts at API boundaries"
        },
        {
          "id": "article-strings-5",
          "title": "Copying versus accessing an existing string"
        },
        {
          "id": "article-strings-6",
          "title": "UTF-8 and external APIs"
        }
      ]
    },
    {
      "slug": "structs",
      "title": "Structs, methods and protocols",
      "section": "Language",
      "summary": "Define independent copies and specialize a generic record over its element type.",
      "html": "<h2 id=\"article-structs-1\" tabindex=\"-1\">A record describes fields and the operations that make them meaningful</h2><p>A Clyth struct can own other managed values, expose methods through a typed receiver, and define resource-specific cleanup. A generic declaration describes a family of concrete records; the compiler substitutes its type arguments. For a record with a copy contract, the implementation must construct an independently owned result rather than duplicate its destruction authority.</p><pre data-check=\"run\"><code>struct Box&lt;T&gt; {\n    T value;\n    T read() { return this.value; }\n}\nint32 main() {\n    Box&lt;int32&gt; b = new Box&lt;int32&gt;();\n    b.value = 42;\n    return b.read() - 42;\n}</code></pre><p>Box&lt;int32&gt; is a concrete specialization. The field stores an integer and read returns that scalar. The program constructs the record, assigns its field and checks the returned value. Construction begins the logical owned lifetime; the compiler may place it on the stack when safe.</p><h2 id=\"article-structs-2\" tabindex=\"-1\">Implement a copy operation</h2><p>This <code>Box</code> implements <code>Copyable</code> by constructing a new box and assigning its field. Assigning a box then makes the two fields independently mutable. With a managed element type the field must itself have a valid independent copy operation.</p><pre data-check=\"run\"><code>struct Box&lt;T&gt; : Protocols(Copyable&lt;Box&lt;T&gt;&gt;) {\n    T item;\n    Box&lt;T&gt; deepCopy() {\n        Box&lt;T&gt; result = new Box&lt;T&gt;();\n        result.item = this.item;\n        return result;\n    }\n}\nint32 main() {\n    Box&lt;int32&gt; first = new Box&lt;int32&gt;();\n    first.item = 42;\n    Box&lt;int32&gt; second = first;\n    second.item = 7;\n    return first.item - 42;\n}</code></pre><h2 id=\"article-structs-3\" tabindex=\"-1\">Other protocol operations</h2><p>Indexing and key equality require their corresponding supported operations. Membership can call a receiver’s <code>contains</code> or <code>contains_key</code>. Iteration can use a <code>values()</code> projection. A resource with exclusive external ownership may have no independent copy. Its API must make an ownership transfer or borrow explicit.</p><h2 id=\"article-structs-4\" tabindex=\"-1\">Implement indexed access</h2><p>The checked <code>Indexable</code> signatures give different operations for a read and a write. This one-element register accepts index zero. Its methods check the index before accessing the field.</p><pre data-check=\"run\"><code>protocol Indexable {\n    auto on_read_index(auto index);\n    void on_write_index(auto index, auto value);\n}\nstruct Register : Protocols(Indexable) {\n    int32 value;\n    int32 on_read_index(int32 index) {\n        if (index != 0) { failAt(0, &quot;invalid register index&quot;); }\n        return this.value;\n    }\n    void on_write_index(int32 index, int32 next) {\n        if (index != 0) { failAt(0, &quot;invalid register index&quot;); }\n        this.value = next;\n    }\n}\nint32 main() {\n    Register reg = new Register();\n    reg[0] = 42;\n    return reg[0] - 42;\n}</code></pre><h2 id=\"article-structs-5\" tabindex=\"-1\">Why the copy hook is part of the contract</h2><p>The earlier Box example calls deepCopy when another independent Box is required. Because item is a scalar in that example, assigning the field is straightforward. When item is a managed value, the same assignment must satisfy its own copy contract. A declared view field can preserve an alias only if the referent remains live; copying the outer record cannot magically extend the view’s backing lifetime. A file or native handle may be intentionally noncopyable.</p><h2 id=\"article-structs-6\" tabindex=\"-1\">Cleanup is a record operation, not an application-wide free function</h2><p>A record can implement <code>void on_free()</code> for resource-specific actions. The compiler also cleans up initialized owned fields. This lets a class of resource expose meaningful operations without asking every caller to remember a matching release. If construction or copying fails, only initialized owners are destroyed. The <a href=\"#/docs/faults\">handler-boundary example</a> demonstrates this with a cleanup hook that increments a counter.</p><h2 id=\"article-structs-7\" tabindex=\"-1\">Protocol resolution</h2><p>Protocols describe supported operations, not a runtime bag of method names. The Register example connects index reads to on_read_index and writes to on_write_index; the checks in those methods are part of observable behavior. Generic code cannot assume that every record implements indexing, equality, hashing or independent copying. See <a href=\"#/docs/hashing\">custom key contracts</a> for a complete record implementing multiple protocols.</p><p>Continue with <a href=\"#/docs/collections\">Collections</a>.</p>",
      "keywords": "struct methods Copyable protocol generic Box Indexable",
      "outline": [
        {
          "id": "article-structs-1",
          "title": "A record describes fields and the operations that make them meaningful"
        },
        {
          "id": "article-structs-2",
          "title": "Implement a copy operation"
        },
        {
          "id": "article-structs-3",
          "title": "Other protocol operations"
        },
        {
          "id": "article-structs-4",
          "title": "Implement indexed access"
        },
        {
          "id": "article-structs-5",
          "title": "Why the copy hook is part of the contract"
        },
        {
          "id": "article-structs-6",
          "title": "Cleanup is a record operation, not an application-wide free function"
        },
        {
          "id": "article-structs-7",
          "title": "Protocol resolution"
        }
      ]
    },
    {
      "slug": "third-party",
      "title": "Third-party foundations and attribution",
      "section": "Project",
      "summary": "Production lineage and redistribution notices.",
      "html": "<h2 id=\"article-third-party-1\" tabindex=\"-1\">Why this page exists</h2><p>Clyth includes original compiler and library engineering, faithful adaptations of upstream implementations, linked providers and test-only references. These are different forms of contribution. A native port can remove a C runtime dependency while still relying on the original algorithm or source lineage. Conversely, using a library solely as a differential oracle does not make that library part of the application’s production implementation.</p><h2 id=\"article-third-party-2\" tabindex=\"-1\">Native Clyth implementations</h2><p>CC supplies collection operations and row semantics. Boost.Unordered supplies grouped metadata, candidate filtering, overflow handling and erasure techniques. The compact clone certificate, lookup reuse and profitability proofs are original Kite work. RapidHash supplies byte hashing. The scalar hash uses the single-word multiplier and folded product from Martin Leitner-Ankerl’s unordered_dense. Production fixed-width sorting and stable indirect comparison sorting are original Clyth implementations.</p><h2 id=\"article-third-party-3\" tabindex=\"-1\">Strings, runtime and toolchain</h2><p>STC informed the lexical short-string cutoff. The public string ABI does not link STC’s C library. StringZilla contributes selected byte and memory operations. The SDK contains musl, mimalloc and LLVM-family tools through the pinned Zig distribution. Application and module builds emit adjacent license metadata. Keep that bundle on redistribution.</p><h2 id=\"article-third-party-4\" tabindex=\"-1\">Audit a component</h2><p>Use <code>ExternalLicenses.json</code> for pinned revisions, full texts and affected files and <code>UPSTREAM_PROVENANCE.md</code> in this repository for the implementation lineage. Experimental sorting ports, alternative hash tables and JSON differential controls have separate provenance.</p><h2 id=\"article-third-party-5\" tabindex=\"-1\">Optional source kits</h2><p>The public-data digest modules adapt Monocypher 4.0.2 BLAKE2b under BSD-2-Clause and Mbed TLS 3.6.7 SHA-256 under Apache-2.0. The original C implementations are differential controls. The Clyth ports provide their own native modules. Package sidecars preserve notices for each linked component. The GUI presenter uses raylib, raygui, a musl SDL2 installation and external graphics drivers. Its build produces a separate notices archive. The serial package uses an original Linux tty adapter. The native JSON implementation is original Clyth code; yyjson is its external test oracle.</p><h2 id=\"article-third-party-6\" tabindex=\"-1\">Security components and package transport</h2><p>The native experimental TLS modules adapt Monocypher 4.0.2 X25519, ChaCha20 and Poly1305 code and Mbed TLS 3.6.7 SHA-256, HKDF, ASN.1 and RSA verification code. Their source headers and module notice companions identify the corresponding portions and licenses. Clyth contributes the constrained certificate trust policy, TLS protocol orchestration and owned secret-buffer handling. The core compiler’s explicit erasure lowering is original Clyth work. OpenSSL is an independent interoperability oracle for the native client and a statically linked TLS implementation in the separate clythp HTTPS companion. Its distribution carries its own notices.</p><h3>Upstream Acknowledgment &amp; Maintenance Responsibility</h3><p>Clyth gratefully acknowledges the original developers, maintainers, and contributors whose open-source implementations have contributed to the development of its compiler, standard library, and package ecosystem.</p><p>Where an upstream implementation has been ported, translated, or adapted into Clyth, the resulting implementation is independently developed and maintained by the Clyth project. These adaptations are not official upstream releases and do not imply endorsement, affiliation, or maintenance responsibility on the part of the original developers.</p><p>Bug reports, feature requests, performance concerns, and support requests specific to Clyth implementations should be directed to the respective Clyth repository rather than to the original upstream maintainers.</p><p>All applicable upstream copyrights, licensing terms, and implementation provenance are preserved and acknowledged.</p><h2 id=\"article-third-party-7\" tabindex=\"-1\">How to follow a dependency’s lineage</h2><table><thead><tr><th>Record</th><th>What it tells you</th></tr></thead><tbody><tr><td><a href=\"LICENSE\">LICENSE</a></td><td>The license covering original project contributions.</td></tr><tr><td><a href=\"UPSTREAM_PROVENANCE.md\">UPSTREAM_PROVENANCE.md</a></td><td>Technical attribution, pinned source revisions and adapted components.</td></tr><tr><td><a href=\"ExternalLicenses.json\">ExternalLicenses.json</a></td><td>Canonical machine-readable external licensing records.</td></tr><tr><td><a href=\"ExternalLicenses.md\">ExternalLicenses.md</a></td><td>Readable generated representation of those licensing records.</td></tr></tbody></table><p>Original Clyth contributions use MIT; applicable upstream terms and notices remain in effect for derived material. When distributing an application, keep the emitted notices for its actual linked and source-derived components. When a port is independently released, read its own pinned provenance rather than assuming the upstream project’s latest release is the source used by Clyth.</p>",
      "keywords": "Third-party foundations and attribution Production lineage and redistribution notices.",
      "outline": [
        {
          "id": "article-third-party-1",
          "title": "Why this page exists"
        },
        {
          "id": "article-third-party-2",
          "title": "Native Clyth implementations"
        },
        {
          "id": "article-third-party-3",
          "title": "Strings, runtime and toolchain"
        },
        {
          "id": "article-third-party-4",
          "title": "Audit a component"
        },
        {
          "id": "article-third-party-5",
          "title": "Optional source kits"
        },
        {
          "id": "article-third-party-6",
          "title": "Security components and package transport"
        },
        {
          "id": "article-third-party-7",
          "title": "How to follow a dependency’s lineage"
        }
      ]
    },
    {
      "slug": "tooling",
      "title": "Build tooling",
      "section": "Tooling",
      "summary": "Compiler diagnostics and the editor-independent language server.",
      "html": "<h2 id=\"article-tooling-1\" tabindex=\"-1\">A practical development loop</h2><p>The ordinary workflow is edit, check, build and run. Use the same installed compiler from the terminal and the editor so that a diagnostic, completion or code action describes the actual project being compiled. The language server does not substitute its own language semantics for the compiler.</p><h2 id=\"article-tooling-2\" tabindex=\"-1\">Check source</h2><p>Use <code>clythc check FILE</code> for JSON diagnostics with UTF-16 ranges or <code>--diagnostic-format text</code> for annotated source. Use <code>--warnings-as-errors</code> in CI and <code>--disable-warning CLY3101</code> to suppress shadow warnings. <code>--optimization-remarks</code> explains selected stack placement, snapshot elision, bounds-check elimination, lookup reuse and specialization.</p><h2 id=\"article-tooling-3\" tabindex=\"-1\">A dangling view</h2><p>CLY2101 reports the invalid access, borrow declaration and end of the backing lifetime. Keeping the owner alive preserves aliasing. Creating an independent copy changes which object later mutations affect. The editor checks the proposed copy against the unsaved project before offering an edit.</p><h2 id=\"article-tooling-4\" tabindex=\"-1\">Editor setup</h2><p>Start <code>clyth-lsp</code> over stdio. Select a compiler with <code>CLYTH_LSP_COMPILER</code>. The server passes unsaved source overlays to that compiler. Completion, signature help and navigation use its editor index. Shell installers and packaged integrations are under <code>lsp/editors/</code>.</p><h2 id=\"article-tooling-5\" tabindex=\"-1\">Reading the terminal and editor results</h2><p>Each terminal diagnostic starts at the left margin. Notes and suggestions are indented beneath it. A related source excerpt belongs to its note. The final line counts errors. Machine-readable check output gives zero-based UTF-16 ranges. An editor code action can carry an unsaved version and an explanation of changed semantics. <a href=\"#/docs/ownership\">Inspect the rejected view example</a>.</p><h2 id=\"article-tooling-6\" tabindex=\"-1\">Inspect diagnostics before looking at machine code</h2><pre data-check=\"shell\"><code>clythc check main.clyth --diagnostic-format text\nclythc build main.clyth -o app --emit-llvm app.ll</code></pre><p>The first command is useful while fixing a source problem. The second saves native code and its emitted LLVM for an otherwise successful build. The normal check output is structured JSON; text mode presents one-based source positions with related locations. JSON’s UTF-16 positions are for tools and editors, not the visible line numbers a human should have to translate.</p><h2 id=\"article-tooling-7\" tabindex=\"-1\">Read an ownership diagnostic</h2><p>A dangling-view report should identify the attempted use and the operations that created and invalidated its backing. Fix the relationship rather than merely rearranging syntax. A copy can make an independently owned value survive but changes where later mutations go. An editor suggestion with that semantic effect is not equivalent to an automatic spelling correction.</p><h2 id=\"article-tooling-8\" tabindex=\"-1\">When to use optimization remarks</h2><p>Run a successful source check with --optimization-remarks when investigating a specific allocation, lookup or storage decision. These reports are selective observations, not a complete inventory of LLVM’s transformations. Record the compiler identity and the exact source when reporting a missed optimization. A library should not need to depend on a particular remark for correct operation.</p><p>Continue with <a href=\"#/docs/debugging\">Inspecting recorded and native execution</a>.</p>",
      "keywords": "Build tooling Compiler diagnostics and the editor-independent language server.",
      "outline": [
        {
          "id": "article-tooling-1",
          "title": "A practical development loop"
        },
        {
          "id": "article-tooling-2",
          "title": "Check source"
        },
        {
          "id": "article-tooling-3",
          "title": "A dangling view"
        },
        {
          "id": "article-tooling-4",
          "title": "Editor setup"
        },
        {
          "id": "article-tooling-5",
          "title": "Reading the terminal and editor results"
        },
        {
          "id": "article-tooling-6",
          "title": "Inspect diagnostics before looking at machine code"
        },
        {
          "id": "article-tooling-7",
          "title": "Read an ownership diagnostic"
        },
        {
          "id": "article-tooling-8",
          "title": "When to use optimization remarks"
        }
      ]
    },
    {
      "slug": "types",
      "title": "Types and conversions",
      "section": "Language",
      "summary": "The production profile checks widths, element types and ownership at each use.",
      "html": "<h2 id=\"article-types-1\" tabindex=\"-1\">Choose a type for the data, not for the machine register</h2><p>Fixed-width integer names identify source-level numeric ranges independently of the register width used by the backend. Choose unsigned values for nonnegative counted byte data where appropriate, signed values for quantities that can be negative, and bool for a predicate. The width matters to arithmetic and conversions; it is not merely a hint to the optimizer.</p><table><thead><tr><th>Type</th><th>Meaning</th><th>Example use</th></tr></thead><tbody><tr><td>bool</td><td>true or false</td><td>An existence or validity check</td></tr><tr><td>int8 / int16 / int32 / int64</td><td>Signed integer of the stated width</td><td>Counters, offsets, arithmetic</td></tr><tr><td>uint8 / uint16 / uint32 / uint64</td><td>Unsigned integer of the stated width</td><td>Byte buffers and nonnegative integer fields</td></tr><tr><td>char</td><td>A byte-valued character</td><td>A literal or indexed string byte</td></tr><tr><td>string</td><td>Counted, independently owned bytes</td><td>Text or binary-safe counted input</td></tr><tr><td>array&lt;T&gt; / Vector&lt;T&gt;</td><td>Fixed extent / growable sequence</td><td>Known-length data / changing collection; see <a href=\"#/docs/collections\">array spellings and construction</a>.</td></tr><tr><td>view&lt;T&gt;</td><td>Non-owning access to a live value</td><td>Pass an existing managed object</td></tr></tbody></table><h2 id=\"article-types-2\" tabindex=\"-1\">Conversion, width and arithmetic</h2><pre data-check=\"run\"><code>int32 main() {\n    uint8 octet = 250;\n    int32 widened = cast&lt;int32&gt;(octet);\n    return widened - 250;\n}</code></pre><p>The byte 250 fits in uint8. Widening with cast preserves its numerical value in int32. A narrowing cast explicitly requests a smaller width and may lose information; do not treat it as a runtime range validator. Use a check before narrowing when a larger value would be invalid for the application.</p><pre data-check=\"run\"><code>int32 main() {\n    uint8 n = 255;\n    if (n + 1 != 0) { return 1; }\n    int32 a = -17;\n    if (a % 5 != -2) { return 2; }\n    if (cast&lt;int32&gt;(&#x27;\\x41&#x27;) != 65) { return 3; }\n    return 0;\n}</code></pre><p>The integer operations retain their selected width, including wraparound in the first test. Signed remainder follows the dividend’s sign in the second. Division by zero and signed minimum divided by minus one take a checked failure path. Signed minimum modulo minus one produces zero. The current public language profile does not specify floating-point expression types; the presence of floating-point support in LLVM or graphics providers is not a promise of general language-level floating-point syntax.</p><h2 id=\"article-types-3\" tabindex=\"-1\">Managed type relationships</h2><p>The type argument of a generic collection determines its element semantics. A Vector of integers stores scalar values; a Vector of managed records can own separate stable objects. A Vector of views instead stores non-owning relationships. Generic specializations substitute concrete types, and unsupported operations on those types receive a diagnostic. Neither a record nor a view gives access to arbitrary native memory.</p><h2 id=\"article-types-4\" tabindex=\"-1\">Compile-time type information</h2><p>Kite uses type and layout information to resolve calls, specialize generics and prove copy and ownership contracts. This does not expose general reflection in ordinary programs. The public release rejects unsupported native effects rather than guessing the meaning of a pointer-sized value.</p><p>Continue with <a href=\"#/docs/strings\">Strings and counted bytes</a>.</p>",
      "keywords": "integer cast uint8 width fixed arrays static type information",
      "outline": [
        {
          "id": "article-types-1",
          "title": "Choose a type for the data, not for the machine register"
        },
        {
          "id": "article-types-2",
          "title": "Conversion, width and arithmetic"
        },
        {
          "id": "article-types-3",
          "title": "Managed type relationships"
        },
        {
          "id": "article-types-4",
          "title": "Compile-time type information"
        }
      ]
    },
    {
      "slug": "runtime-type-information",
      "title": "Selective runtime type information",
      "section": "Language",
      "summary": "The production profile checks widths, element types and ownership at each use.",
      "html": "<p>See <a href=\"#/docs/types\">Types and conversions</a>.</p>",
      "keywords": "",
      "redirect": "types"
    },
    {
      "slug": "language-freeze",
      "title": "V1.0.0 language freeze",
      "section": "Project",
      "summary": "Read the qualification record alongside the source-language contract.",
      "html": "<p>See <a href=\"#/docs/status\">Release status and implementation limits</a>.</p>",
      "keywords": "",
      "redirect": "status"
    },
    {
      "slug": "bootstrap-performance",
      "title": "Compiler performance and production policy",
      "section": "Compiler",
      "summary": "Bootstrap Seed 0.8.0 is the Go recovery/seed compiler; Clyth Compiler 1.0.0 is the canonical production compiler, and Stage-1/Stage-2 names describe build generations rather than maintained compiler versions.",
      "html": "<p>See <a href=\"#/docs/bootstrap-versioning\">Bootstrap seed and compiler generations</a> for the current reference.</p>",
      "keywords": "",
      "redirect": "bootstrap-versioning"
    },
    {
      "slug": "core-ir",
      "title": "Core IR · Kite compiler map",
      "section": "Compiler",
      "summary": "Explore the canonical compiler by production source file and declaration.",
      "html": "<h2 id=\"article-core-ir-1\" tabindex=\"-1\">What Core IR is for</h2><p>LLVM is an excellent native backend, but the compiler must decide Clyth-specific questions before their meaning is lost in machine-level addresses and calls. Who owns this value? Is that view still valid? Does this operation commit a transfer? Which initialized fields need cleanup on a failed constructor? Core IR carries the typed operations and facts that make such decisions possible. Kite is the engine using those operations, not an independent virtual machine.</p><h2 id=\"article-core-ir-2\" tabindex=\"-1\">Core IR and Kite</h2><p>Core IR carries typed operations, values and control-flow information. Kite is the engine that analyzes these facts. Its pure scalar queue is local to a basic block. A memory effect, call or exceptional edge can force pending operations to be emitted. Source checking, analysis and LLVM generation interleave; the current compiler does not materialize a universal whole-program MemorySSA graph.</p><h2 id=\"article-core-ir-3\" tabindex=\"-1\">Finding a change</h2><p>Select an area in the explorer. Each entry comes from <code>compiler/selfhost/sources.txt</code>. Look up a declaration, inspect its surrounding source, then verify a change through the public CLI and the bootstrap gate.</p><h2 id=\"article-core-ir-4\" tabindex=\"-1\">Trace a program in the implementation</h2><p>Source-level ownership commits, projected addresses and exceptional exits remain distinct operations during lowering. <code>compiler/selfhost/kite.clyth</code> holds the local pure expression queue. Specialized analysis lives in files such as <code>probe.clyth</code>, <code>placement.clyth</code> and <code>loop_ranges.clyth</code>. Consult the generated map for their current declarations. This explains why a safe optimization in one block may stop at an effectful boundary.</p><h2 id=\"article-core-ir-5\" tabindex=\"-1\">A practical way to read the implementation</h2><p>Start with a small source example whose expected behavior is clear. Inspect the ordinary diagnostic check, then emit LLVM using the same installed compiler. Find the relevant function and its calling context in the source map. The useful question is not merely how many instructions appear, but which source-level obligation accounts for each operation and which conditions let the compiler omit it.</p><table><thead><tr><th>Area</th><th>Question to ask</th></tr></thead><tbody><tr><td>Typed input and declarations</td><td>Which concrete signature, record and specialization was selected?</td></tr><tr><td>Placement / ownership</td><td>What creates, borrows, moves or invalidates backing?</td></tr><tr><td>Local scalar queue</td><td>Which pure operations can remain pending within the current block?</td></tr><tr><td>Effects and range checks</td><td>What prevents a load, index check or lookup from being reused?</td></tr><tr><td>LLVM lowering</td><td>Which validated native operation implements this source effect?</td></tr></tbody></table><p>The explorer below describes the supplied source-map snapshot. A file path or line number can move after a source update. Use the matching source release to reproduce a particular inspection. For the historical distinction between this frontend and the earlier graph-heavy discovery engine, see <a href=\"#/docs/ownership-redesign-history\">the ownership redesign</a>.</p>",
      "keywords": "Core IR · Kite compiler map Explore the canonical compiler by production source file and declaration.",
      "outline": [
        {
          "id": "article-core-ir-1",
          "title": "What Core IR is for"
        },
        {
          "id": "article-core-ir-2",
          "title": "Core IR and Kite"
        },
        {
          "id": "article-core-ir-3",
          "title": "Finding a change"
        },
        {
          "id": "article-core-ir-4",
          "title": "Trace a program in the implementation"
        },
        {
          "id": "article-core-ir-5",
          "title": "A practical way to read the implementation"
        }
      ]
    },
    {
      "slug": "benchmarking",
      "title": "Benchmarking and publication",
      "section": "Project",
      "summary": "Explore campaign-specific performance data, compare compatible workloads, and import new results.",
      "html": "<h2 id=\"article-benchmarking-1\" tabindex=\"-1\">Read the measurements in their actual context</h2><p>The release campaign measures a set of specific implementations on one recorded system configuration. It is not a single universal performance score for eight languages. The eight languages occupy nine lanes because C# has separate Native AOT and JIT builds. A microbenchmark, a complete collection lifecycle, and an HTTP server exercise different work. They are shown separately so a fast operation cannot hide a slow application or vice versa.</p><h2 id=\"article-benchmarking-2\" tabindex=\"-1\">Benchmark sources and provenance</h2><p>The Cobralyth repository owns benchmark source implementations for Clyth, C, C++, Rust, Go, Java, C#, and JavaScript/Node.js. Each language has its own workload sources. A common harness builds and validates equivalent cases, runs supported toolchains and publishes measured evidence.</p><h2 id=\"article-benchmarking-3\" tabindex=\"-1\">Workload families</h2><p>Fixed arrays, Vector/dynamic arrays, linked List, Map, Set, strings, scalar kernels, allocations/ownership and HTTP workloads use defined operation counts, types, data sizes and observable checksums. Matched-algorithm results and idiomatic-library comparisons are distinct series. HTTP comparisons separate protocol, inline/file responses, TLS, framework and concurrency.</p><h2 id=\"article-benchmarking-4\" tabindex=\"-1\">Published results</h2><p>Versioned, machine-readable outputs under <code>benchmarks/results/</code> are copied into this documentation website's <code>assets/benchmarks/</code> by an independent publishing script. Stable benchmark identifiers, toolchain revisions, hardware, sample counts, raw references, dispersion and units allow interactive charts and historical compiler comparisons. Missing runtime/toolchain entries are marked unavailable rather than inferred.</p><h2 id=\"article-benchmarking-5\" tabindex=\"-1\">Interpretation</h2><p>Report repeated interleaved samples and uncertainty. Small median differences do not establish universal language-level superiority. Historical release comparisons require matched machines and workload definitions.</p><h2 id=\"article-benchmarking-6\" tabindex=\"-1\">Identify a measured release</h2><p>The historical lab table below retains its original compiler, commands, measurement scope and host information. Its reproduction commands belong to that historical checkout. For the current suite use <code>./benchmark.sh plan</code> to inspect supported cases before measuring. An actual release run is launched separately by its operator. Runtime startup, warmup and sustained samples have different boundaries.</p><h2 id=\"article-benchmarking-7\" tabindex=\"-1\">How to read the explorer</h2><p>Start with the environment and campaign identity. For operation measurements choose the warmed or cold phase, the workload size and a comparison group. Absolute values retain their published units. Relative values compare with the selected reference within a compatible group; for time and memory smaller is favorable, while throughput is larger-is-better. Missing cells are missing evidence or unsupported workloads, not zero execution time.</p><p>Repeated HTTP configurations use interleaved samples and report the published median and available dispersion. Match protocol, worker count, connection reuse, response path and scope before comparing lanes. The separate four-second application-efficiency observations expose throughput, memory, latency and other available metrics but are single observations, not repeated stability estimates. A tiny median difference is not evidence of a statistically established lead.</p><h2 id=\"article-benchmarking-8\" tabindex=\"-1\">Why the cold and warm measurements both matter</h2><p>The cold Vector workload times the first kernel invocation, including first-use allocator effects; it does not include process launch. Warmed growth measures repeated execution after preparation. Revision 7 preserves the qualified mimalloc settings because candidate changes improving the cold case introduced other regressions. The custom-hash Map correction is also retained as a distinct engineering event: its changed hash preparation fixes a pathological starting-group distribution without changing the benchmark input. Both are documented rather than removed.</p><h2 id=\"article-benchmarking-9\" tabindex=\"-1\">Publish a new campaign</h2><p>Run the compiler repository’s benchmark suite with a new campaign identity. From this documentation repository, import the completed results directory and explicitly select the printed campaign ID. The importer copies original evidence and regenerates the browser data used by the explorer.</p><pre data-check=\"shell\"><code>python3 tools/import_benchmarks.py /path/to/Cobralyth/benchmarks/results \\\n    --campaign suite-20261207T053010576724Z</code></pre><p>The ID above identifies the V1.0.0 revision 7 campaign; replace it for a different run. A historical result must never fill a missing lane in a new campaign. The downloaded release presentation is a fixed snapshot; changing the website’s selected data does not retroactively alter it.</p>",
      "keywords": "benchmark clyth bench local docs deploy graphs tables json csv h2o cpu affinity",
      "outline": [
        {
          "id": "article-benchmarking-1",
          "title": "Read the measurements in their actual context"
        },
        {
          "id": "article-benchmarking-2",
          "title": "Benchmark sources and provenance"
        },
        {
          "id": "article-benchmarking-3",
          "title": "Workload families"
        },
        {
          "id": "article-benchmarking-4",
          "title": "Published results"
        },
        {
          "id": "article-benchmarking-5",
          "title": "Interpretation"
        },
        {
          "id": "article-benchmarking-6",
          "title": "Identify a measured release"
        },
        {
          "id": "article-benchmarking-7",
          "title": "How to read the explorer"
        },
        {
          "id": "article-benchmarking-8",
          "title": "Why the cold and warm measurements both matter"
        },
        {
          "id": "article-benchmarking-9",
          "title": "Publish a new campaign"
        }
      ]
    },
    {
      "slug": "v1-0-1-planning",
      "title": "Post-V1 language evolution",
      "section": "Historical",
      "summary": "Maintenance policy and future engineering opportunities, distinct from current qualified features.",
      "html": "<h2 id=\"article-v1-0-1-planning-1\" tabindex=\"-1\">The 1.x release line</h2><p>Version 1.0.0 defines the current source contract. Subsequent 1.x releases are intended to improve correctness, diagnostics, optimization, library implementations and tooling without reopening unrelated syntax or ownership semantics. The language specification, compiler implementation and optional package versions have distinct release lifecycles.</p><h2 id=\"article-v1-0-1-planning-2\" tabindex=\"-1\">Known opportunities, not promised features</h2><p>Revision 7 retains the qualified native linking strategy. ThinLTO, independent native TLS security review, an independent CDB native-debug backend, and further native graphics ports are separate engineering opportunities. The current package versions can evolve without needing to redesign Kite or increment the language version for every library change. Performance investigations should use real workloads and preserve semantics, not target an attractive benchmark at the expense of another.</p><h2 id=\"article-v1-0-1-planning-3\" tabindex=\"-1\">Earlier proposals</h2><p>Header-aware foreign declarations and unrestricted pointer ownership were discussed in earlier drafts. Those proposals do not define the current language. The <a href=\"#/docs/historical-specifications\">archived standards</a> preserve the prior wording; the <a href=\"#/docs/status\">release status</a> explains the qualified profile. No date or feature delivery is promised by this page.</p>",
      "keywords": "language freeze post-v1 2.0 future extern c",
      "outline": [
        {
          "id": "article-v1-0-1-planning-1",
          "title": "The 1.x release line"
        },
        {
          "id": "article-v1-0-1-planning-2",
          "title": "Known opportunities, not promised features"
        },
        {
          "id": "article-v1-0-1-planning-3",
          "title": "Earlier proposals"
        }
      ]
    },
    {
      "slug": "concurrency",
      "title": "Clythroutines and concurrency",
      "section": "Standard Library",
      "summary": "Clythroutines use native pthreads and deterministic joins.",
      "html": "<h2 id=\"article-concurrency-1\" tabindex=\"-1\">A worker handle owns a completion obligation</h2><p>Starting a Clythroutine is not merely calling a function asynchronously and discarding its return value. A run expression launches a supported native pthread and returns a typed Routine handle. That handle owns the obligation to join the worker and dispose of an unclaimed result or failure. The completion obligation is part of the same deterministic cleanup model used for other managed resources.</p><h2 id=\"article-concurrency-2\" tabindex=\"-1\">A nested worker</h2><pre data-check=\"run\"><code>clythroutine leaf(int32 n) -&gt; int32 { return 84/n; }\nclythroutine parent(int32 n) -&gt; int32 {\n    Routine&lt;int32&gt; task=run leaf(n);\n    return task.join();\n}\nint32 main() {\n    Routine&lt;int32&gt; task=run parent(2);\n    return task.join()-42;\n}</code></pre><h2 id=\"article-concurrency-3\" tabindex=\"-1\">Ownership and failure</h2><p>A handle owns its pending join. Explicit join consumes that responsibility; scope exit joins a remaining handle. The joined failure carries the worker’s typed exception. Borrowed inputs must remain alive and cannot be accessed incompatibly while the worker holds its loan. Opaque native accesses require trusted contracts.</p><h2 id=\"article-concurrency-4\" tabindex=\"-1\">A loan ends at join</h2><p>Launching a worker evaluates the arguments before starting one native pthread. A named dense owner can be borrowed until its proven join. Concurrent conflicting access is rejected. A forgotten handle joins at scope exit and releases any unclaimed result. In a routine’s terminal <code>run as</code>, outgoing children are joined before the target runs on the current native thread.</p><pre data-check=\"run\"><code>clythroutine readFirst(view&lt;Vector&lt;int32&gt;&gt; numbers) -&gt; int32 { return numbers[0]; }\nint32 main() {\n    Vector&lt;int32&gt; numbers = [42];\n    Routine&lt;int32&gt; pending = run readFirst(numbers);\n    int32 result = pending.join();\n    numbers[0] = 7;\n    return result - 42;\n}</code></pre><h2 id=\"article-concurrency-5\" tabindex=\"-1\">Inspect native workers</h2><p>The optional CDB bridge captured the main thread and two Clythroutines making recursive calls. It recorded ten distinct activations, fifteen selected source stops and a maximum stack depth of five. Switch threads at a fixed cursor to inspect a caller’s last observed scalar. Execution order may change between recordings. A source trace records the observed schedule. See <a href=\"#/docs/debugging\">Debugging</a>.</p><h2 id=\"article-concurrency-6\" tabindex=\"-1\">Follow a loan through a worker</h2><pre data-check=\"run\"><code>clythroutine answer(view&lt;Vector&lt;int32&gt;&gt; out) -&gt; void {\n    out[0] = 42;\n}\nint32 main() {\n    Vector&lt;int32&gt; result = [0];\n    if (result.size() == 1) {\n        Routine&lt;void&gt; worker = run answer(result);\n    }\n    return result[0] - 42;\n}</code></pre><p>The Vector result belongs to main. The worker receives a view of that allocation and writes its first element. Its handle is scoped within the if block. Exiting the block joins the worker before the next statement reads the Vector, even though the source does not spell join explicitly. The outer owner survives the block; the loan does not allow an incompatible concurrent access while the worker is active.</p><h2 id=\"article-concurrency-7\" tabindex=\"-1\">Nested workers and terminal run as</h2><pre data-check=\"run\"><code>clythroutine finish(int32 x) -&gt; int32 { return x + 2; }\nclythroutine parent(int32 x) -&gt; int32 {\n    Routine&lt;int32&gt; child = run finish(x);\n    run as finish(x + child.join());\n}\nint32 main() {\n    Routine&lt;int32&gt; h = run parent(19);\n    return h.join() - 42;\n}</code></pre><p>The parent starts a child and joins it while preparing the replacement argument. finish receives the sum of the parent argument and the child’s result, then adds two. The value is 42 and the top-level main returns zero. Terminal run as continues on the outgoing routine’s native thread after applicable cleanup; it does not mean that arbitrary recursive functions are always transformed into this operation.</p><h2 id=\"article-concurrency-8\" tabindex=\"-1\">Failure, scheduling and scope</h2><p>A worker failure becomes the failed completion result and is propagated when joined. It does not unwind through another machine thread’s stack. Two workers may execute in different orders across recordings; the source ownership model does not guarantee a deterministic scheduler. Do not mutate a borrowed buffer concurrently merely because the workers have distinct handles. The release checks supported loans and effects and rejects unresolved conflicts; it does not insert a mutex automatically to make an unsafe access safe.</p><p>The <a href=\"#/docs/faults\">exceptions guide</a> explains the handler boundary, and <a href=\"#/docs/debugging\">CDB</a> explains how recorded observations and native debugging differ.</p>",
      "keywords": "Clythroutines and concurrency Clythroutines use native pthreads and deterministic joins.",
      "outline": [
        {
          "id": "article-concurrency-1",
          "title": "A worker handle owns a completion obligation"
        },
        {
          "id": "article-concurrency-2",
          "title": "A nested worker"
        },
        {
          "id": "article-concurrency-3",
          "title": "Ownership and failure"
        },
        {
          "id": "article-concurrency-4",
          "title": "A loan ends at join"
        },
        {
          "id": "article-concurrency-5",
          "title": "Inspect native workers"
        },
        {
          "id": "article-concurrency-6",
          "title": "Follow a loan through a worker"
        },
        {
          "id": "article-concurrency-7",
          "title": "Nested workers and terminal run as"
        },
        {
          "id": "article-concurrency-8",
          "title": "Failure, scheduling and scope"
        }
      ]
    },
    {
      "slug": "kite-ir",
      "title": "Kite engine",
      "section": "Compiler",
      "summary": "Explore the canonical compiler by production source file and declaration.",
      "html": "<p>See <a href=\"#/docs/core-ir\">Core IR · Kite compiler map</a> for the current reference.</p>",
      "keywords": "",
      "redirect": "core-ir"
    },
    {
      "slug": "mecc-og",
      "title": "Historical MECC / LAEC-OG architecture",
      "section": "Historical",
      "summary": "Historical engineering record; not current Clyth V1.0.0 semantics.",
      "html": "<p>This historical route has been consolidated into <a href=\"#/docs/mecc\">Historical ownership architectures</a>.</p>",
      "keywords": "mecc og ownership graph entity owner borrow containers estates no reference counting kite",
      "redirect": "mecc"
    },
    {
      "slug": "ownership-redesign-history",
      "title": "Ownership redesign · historical rationale",
      "section": "Historical",
      "summary": "The limits of unrestricted pointer inference and the transition to explicit copy, view, transfer and compile-time cleanup.",
      "keywords": "Clyth 0.5.0 0.6.0 MECC LAEC OG history ownership redesign provenance",
      "html": "<h2 id=\"article-ownership-redesign-history-1\" tabindex=\"-1\">Why the ownership graph changed</h2><p>The pre-amendment compiler attempted to infer a single-owner destruction plan from ordinary pointer expressions. Those expressions could create aliases, publish allocations into global or container storage, retain old generations or cross call and exception boundaries. The analysis needed to reconstruct both the identity and current contents of a backing allocation, and independently verify that every cleanup occurred exactly once.</p><h2 id=\"article-ownership-redesign-history-2\" tabindex=\"-1\">What made the previous model expensive</h2><p>A compiler needs facts at the point of each memory operation, not just a list of names that may refer to the same address. For example, resizing a buffer can preserve an old owner if allocation fails, retire it when replacement commits, or leave a borrowed generation live until its last access. A correct proof must distinguish these paths. Recursion, mutation, nested containers and exceptional call outcomes compound the problem. Historical development logs record attempts to make these representations finite, compact, demand-driven and independently verifiable. They also show why a large passing regression suite did not establish canonical self-hosting.</p><h2 id=\"article-ownership-redesign-history-3\" tabindex=\"-1\">The new source contract</h2><p>The November amendment replaced arbitrary pointer-based ownership inference in ordinary code with an explicit value model. <code>new T(...)</code> constructs an owner. Copyable assignment creates an independent value, <code>view&lt;T&gt;</code> is non-owning, and <code>transfer()</code> or a consuming insertion establishes a new owner on its defined path. The compiler still has to verify liveness, cleanup, commit ordering and native effects, but it no longer needs to infer whether each ordinary value expression is an owning or borrowing raw pointer.</p><pre data-check=\"run\"><code>struct Item { int32 number; }\nint32 main() {\n    Vector&lt;Item&gt; a = new Vector&lt;Item&gt;();\n    Vector&lt;Item&gt; b = new Vector&lt;Item&gt;();\n    Item original = new Item();\n    view&lt;Item&gt; observed = a.push(original);\n    b.push(a.transfer(0));\n    a.clear();\n    observed.number = 7;\n    return b[0].number - 7;\n}</code></pre><p>The first insertion makes a own the Item and returns a view to that item. The transfer removes the owner from a and insertion into b commits its new owner. Clearing a cannot destroy the removed item. The view still reaches the same allocation; assigning seven through observed is therefore visible through b. The negative counterpart is clearing the container that still owns a viewed item and then reading that view.</p><h2 id=\"article-ownership-redesign-history-4\" tabindex=\"-1\">The final role of LAEC-OG</h2><p>LAEC-OG remains the current name for the Lifetime-Aware Entanglement &amp; Cleanup — Ownership Graph. It checks the explicit relationships of the amended language, not the older unrestricted discovery model. Kite constructs and optimizes Core IR operations, including lifetime and cleanup information. The released frontend does not materialize the earlier universal MemorySSA graph. Required safety proofs remain mandatory; the absence of a proof is not an instruction to insert a runtime reference counter.</p><h2 id=\"article-ownership-redesign-history-5\" tabindex=\"-1\">Historical sources</h2><p>The <a href=\"#/docs/historical-specifications\">specification archive</a> preserves the virtual-reference draft and the pre-value-ownership edition. The <a href=\"#/docs/specification-migration-audit\">migration audit</a> is a historical editorial artifact, not an open list of changes to the current contract. The <a href=\"#/docs/development-history\">development history</a> describes the chronology and the wider performance work.</p>",
      "outline": [
        {
          "id": "article-ownership-redesign-history-1",
          "title": "Why the ownership graph changed"
        },
        {
          "id": "article-ownership-redesign-history-2",
          "title": "What made the previous model expensive"
        },
        {
          "id": "article-ownership-redesign-history-3",
          "title": "The new source contract"
        },
        {
          "id": "article-ownership-redesign-history-4",
          "title": "The final role of LAEC-OG"
        },
        {
          "id": "article-ownership-redesign-history-5",
          "title": "Historical sources"
        }
      ]
    },
    {
      "slug": "value-ownership",
      "title": "Value ownership",
      "section": "Language",
      "summary": "Deterministic value ownership and lifetime validation are compile-time responsibilities for ordinary Clyth programs.",
      "keywords": "",
      "html": "<p>See <a href=\"#/docs/ownership\">Ownership and lifetime</a> for the current reference.</p>",
      "redirect": "ownership"
    },
    {
      "slug": "specification-migration-audit",
      "title": "Specification migration audit",
      "section": "Historical",
      "summary": "Historical engineering record; not current Clyth V1.0.0 semantics.",
      "html": "<p><strong>Archived editorial record, November 22, 2026.</strong> The material below reflects a specification migration in progress. It is preserved as historical evidence, not a list of outstanding V1.0.0 requirements. See <a href=\"#/docs/development-history\">the updated history</a> and <a href=\"#/docs/ownership\">the released ownership rules</a> before reading it.</p><aside class=\"historical-banner\"><strong>Historical reference only.</strong> This page is retained to explain prior design decisions. The current language specification and current topic guides take precedence.</aside><div class=\"status-note\"><strong>Historical or planning material.</strong> This page preserves earlier design context and is not the current Clyth V1.0.0 language contract. Consult the <a href=\"specifications/current/Clyth_V1.0.0_Language_Specification.pdf\">current language specification</a> for normative behavior.</div><div class=\"status-note\"><strong>Editorial review, not additional language law.</strong> The new <code>new T(...)</code> managed-construction rule is normative. Remaining findings are a prioritized checklist for review after compiler implementation.</div><h1>Clyth V1.0.0 + Amendment 1 — complete specification retirement and rewrite audit</h1>\n<p><strong>Audit date:</strong> 2026-11-22<br />\n<strong>Basis:</strong> the 2,000+-line <code>Clyth_V1.0.0_Language_Specification.tex</code> supplied in the latest official documentation archive, and the corresponding documentation website sources.<br />\n<strong>Status:</strong> Editorial and migration audit, <strong>not</strong> authorization to change unrelated normative language rules.<br />\n<strong>New normative addition completed:</strong> <code>Construction syntax and storage placement</code>, inserted into Amendment 1. Remaining entries are actionable review findings for the production migration and final specification/website cleanup.</p>\n<h2 id=\"article-specification-migration-audit-1\" tabindex=\"-1\">Decision now recorded in the active language standard</h2>\n<p>For ordinary non-primitive <strong>managed object construction</strong>, use <code>new T(...)</code> consistently. <code>new</code> creates an owned value; it does <strong>not</strong> guarantee heap allocation. Kite may select SSA/register, stack, direct return-destination, or heap storage where the observable semantics permit. <code>int32 n = 1</code>, ordinary numeric/boolean/character expressions and compiler-defined string literals do not need <code>new</code>. Values <strong>received</strong> from a factory call, transfer, copy or standard literal are not newly constructed at the receiving assignment. Native pointer exposure, identity, FFI stability, specified allocation failure, destructor order and exception cleanup constrain placement.</p>\n<pre><code class=\"language-clyth\">int32 x = 10;\nstring label = &quot;ready&quot;;\nPoint p = new Point(1, 2);       // no source-level heap commitment\nview&lt;Point&gt; borrowed = p;\nPoint second = p;                // Copyable-directed copy\nPoint relocated = p.transfer(); // owner moves; p is moved-from\n</code></pre>\n<p>This is <strong>not</strong> a mandatory Lua-style JIT or a promise that a non-escaping object is <em>always</em> stack allocated. Clyth is ahead-of-time and its optimizer can apply escape analysis and scalar replacement without requiring dynamic compilation.</p>\n<h2 id=\"article-specification-migration-audit-2\" tabindex=\"-1\">Chapter-by-chapter editorial audit</h2>\n<table>\n<thead>\n<tr>\n  <th>Source area (LaTeX)</th>\n  <th>Assessment</th>\n  <th>Required retirement/rewrite or verification</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n  <td><strong>Amendment 1: value ownership</strong> (starting around line 44)</td>\n  <td><strong>KEEP + EXTEND</strong></td>\n  <td>Keep one-owner/value/view/copy/transfer rules. New construction subsection added. Explicitly test object identity, destructor side effects, placement and failure semantics.</td>\n</tr>\n<tr>\n  <td><strong>Amendment 1: views</strong></td>\n  <td><strong>KEEP</strong></td>\n  <td>Views never own; use-after-destruction rejected. Clarify subobject replacement and dynamic-index invalidation rather than promising static inference where the identity cannot be proved.</td>\n</tr>\n<tr>\n  <td><strong>Amendment 1: Copyable</strong></td>\n  <td><strong>KEEP + CLARIFY</strong></td>\n  <td>Confirm the method example describes one implementation option, not a compulsory pair. Document ownership-safe shallow-copy effects and non-copyable types.</td>\n</tr>\n<tr>\n  <td><strong>Amendment 1: transfers / consuming calls</strong></td>\n  <td><strong>KEEP</strong></td>\n  <td>Selected signature determines consuming behavior; <code>push(a)</code> need not spell <code>move</code>. <code>.transfer(index)</code> commits independently of destination insertion; exception cleanup must retain exact ownership.</td>\n</tr>\n<tr>\n  <td><strong>Amendment 1: intrinsic/FFI</strong></td>\n  <td><strong>KEEP, verify against compiler</strong></td>\n  <td><code>intrinsic_OnFree</code> is compile-time, protected namespace. <code>T*</code> / <code>view&lt;T*&gt;</code> live only in trusted code. Release must match allocator; native resources vs compiler-managed fields must not be double-freed.</td>\n</tr>\n<tr>\n  <td><strong>About V1: status / freeze</strong> (around 261–336)</td>\n  <td><strong>REWRITE</strong></td>\n  <td>Statements that V1.x source semantics were unchangeable conflict with ratified Amendment 1. Mark freeze decisions as historical, give the <em>current</em> amended normative status and date, and avoid describing the current seed as obsolete.</td>\n</tr>\n<tr>\n  <td><strong>Historical alpha</strong> (around 337)</td>\n  <td><strong>KEEP AS HISTORY</strong></td>\n  <td>Archive 0.5/0.6, pre-amendment pointer/MECC documents, and decision chronology. Do not teach their syntax as current language rules.</td>\n</tr>\n<tr>\n  <td><strong>Release/build overview</strong> (around 352–435)</td>\n  <td><strong>REWRITE</strong></td>\n  <td>Describes old Bootstrap Seed 0.8.0/old Clyth pipeline, ordinary machine-pointer semantics, and MECC cleanup. Align with clean Go seed → Stage 1 → Stage 2 → Stage 3, musl/Zig, and planned frozen C++ V1 reference as <em>future</em>, not current.</td>\n</tr>\n<tr>\n  <td><strong>Language Contract: imports / prelude</strong></td>\n  <td><strong>REVIEW</strong></td>\n  <td>Keep imports; ensure compiler-owned primitives and bootstrap/production libraries share <strong>observable</strong> semantics but not implementations. No native pointer use in ordinary import examples.</td>\n</tr>\n<tr>\n  <td><strong>Clyth Core, protocols, intrinsic types</strong> (around 466–535)</td>\n  <td><strong>REWRITE SELECTIVELY</strong></td>\n  <td>Preserve protocol contracts and <code>intrinsic_struct</code>. Formalize <code>new</code> construction of ordinary managed objects, trusted native operations, user-authored adapters, and standard primitive/collection literals. Remove residual implicit raw-pointer assumptions.</td>\n</tr>\n<tr>\n  <td><strong>Inheritance and parent subobjects</strong> (around 536–619)</td>\n  <td><strong>REWRITE HIGH PRIORITY</strong></td>\n  <td>Contains ordinary <code>Node* next</code>, pointer-to-parent conversions, and pointer-oriented parent layouts. Convert public examples to owned fields or explicit views; retain native layout adjustments only as compiler/ABI implementation detail. Require correct parent cleanup.</td>\n</tr>\n<tr>\n  <td><strong>Selective RTTI</strong> (around 620–687)</td>\n  <td><strong>REWRITE HIGH PRIORITY</strong></td>\n  <td>Examples <code>Base* value</code> / <code>Child* child</code> contradict no-raw-pointer user space. Replace with typed <code>view&lt;Base&gt;</code> / narrowed <code>view&lt;Child&gt;</code> or owned-value flow; preserve dynamic identity and type tests, not physical pointer syntax.</td>\n</tr>\n<tr>\n  <td><strong>Strings</strong> (around 688–757)</td>\n  <td><strong>REWRITE HIGH PRIORITY</strong></td>\n  <td>Explicit current <code>string*</code> identity claim is obsolete. Retain value semantics, literals, content equality, optional zero-copy optimization, and FFI adapter NUL-view. Review <code>string.view(range)</code> return semantics and <code>List&lt;string&gt;</code> vs <code>Vector&lt;string&gt;</code> naming.</td>\n</tr>\n<tr>\n  <td><strong>JSON</strong> (around 758–797)</td>\n  <td><strong>REVIEW</strong></td>\n  <td>Confirm JSON model values are owned/view-consistent, parse results are already-owned factory values (no extra <code>new</code> at assignment). Node/arena backing remains internal.</td>\n</tr>\n<tr>\n  <td><strong>Collections</strong> (around 798–839)</td>\n  <td><strong>REWRITE HIGH PRIORITY</strong></td>\n  <td>Calls <code>array&lt;T&gt;</code> a <em>raw</em> structural array and guarantees <code>Vector</code> a growable contiguous sequence without differentiating stable-view contracts. Specify representation independence, element transfer, consuming insertions, dynamic index invalidation and independent <code>Copyable</code> duplication. Preserve CC attribution historically.</td>\n</tr>\n<tr>\n  <td><strong>Member visibility</strong> (around 840–861)</td>\n  <td><strong>REVIEW</strong></td>\n  <td>Visibility is fine; example user struct with raw internal array should be reclassified compiler-owned intrinsic or safe ordinary type, and methods should have explicit effects.</td>\n</tr>\n<tr>\n  <td><strong>Callables/lambdas</strong> (around 862–915)</td>\n  <td><strong>REWRITE EXAMPLES</strong></td>\n  <td><code>void(Item *item)</code> is an ordinary raw-pointer example. Replace with <code>view&lt;Item&gt;</code> or consuming/owned parameter contracts. Ensure capture and escaping callback rules are explicit.</td>\n</tr>\n<tr>\n  <td><strong>Native C declarations / variadics</strong> (around 916–1046)</td>\n  <td><strong>REVIEW + ISOLATE</strong></td>\n  <td>Keep <code>extern C</code> in trusted adapters and normal scalar native calls. Replace general-user pointer-pack language and old <code>uintptr</code> assumptions with trusted ABI representation and value/view semantics.</td>\n</tr>\n<tr>\n  <td><strong>Enums, switch, membership / iteration</strong> (around 1047–1108)</td>\n  <td><strong>KEEP, VERIFY</strong></td>\n  <td>Iteration access type should be specified (<code>view&lt;T&gt;</code> vs <code>T</code> copy), especially when mutation/removal occurs during iteration. Numeric enum values unaffected.</td>\n</tr>\n<tr>\n  <td><strong>Hash/equality</strong> (around 1109–1152)</td>\n  <td><strong>REVIEW</strong></td>\n  <td>Retain value-based hashing and identity where explicitly selected. Physical-address hashing belongs in trusted code; user-space object identity must be defined without arbitrary <code>T*</code>.</td>\n</tr>\n<tr>\n  <td><strong>Native Memory Boundary</strong> (around 1153–1189)</td>\n  <td><strong>KEEP + POLISH</strong></td>\n  <td>Already restricts <code>malloc/free</code>, raw native pointers, allocation and ABI behavior. Reconfirm <code>intrinsic_OnFree</code>, owned/borrowed native-pointer syntax, allocator-specific deallocators, FFI error paths and cleanup ordering in one canonical section.</td>\n</tr>\n<tr>\n  <td><strong>Exceptions</strong> (around 1190–1362)</td>\n  <td><strong>REWRITE HIGH PRIORITY</strong></td>\n  <td>“For a pointer dereference” and the <code>Item*</code> example contradict ordinary <code>view&lt;T&gt;</code>. Separate <em>nullable value/view dereference</em> (possible defined runtime null check) from <em>expired view</em> (static rejection). Replace 'raw arrays' zero-cost terminology with safe collection contracts.</td>\n</tr>\n<tr>\n  <td><strong>Project/package metadata</strong> (around 1363–1532)</td>\n  <td><strong>REVIEW</strong></td>\n  <td>Mostly orthogonal; ensure no package setting silently enables raw ownership in ordinary source. Trusted module authorization needs auditable metadata, never implicit trust by import.</td>\n</tr>\n<tr>\n  <td><strong>Build/distribution</strong> (around 1533–1633)</td>\n  <td><strong>REWRITE</strong></td>\n  <td>Align documented bootstrap with single <code>build_bootstrapped_binary.sh</code>, source-only cycle check, <code>dist/clyth</code>, Zig/musl and GNU ABI checks. Distinguish reported bootstrap-profile convergence from complete normative conformance.</td>\n</tr>\n<tr>\n  <td><strong>Debugging</strong> (around 1634–1645)</td>\n  <td><strong>KEEP</strong></td>\n  <td>Debugger information should distinguish ownership identity, views, physical placement, and source-level <code>new</code> without claiming every object is heap allocated.</td>\n</tr>\n<tr>\n  <td><strong>Compiler Pipeline</strong> (around 1646–1670)</td>\n  <td><strong>KEEP + UPDATE</strong></td>\n  <td>Preserve naming: <strong>Kite</strong> is engine, <strong>Core IR</strong> is representation. Show construction lowering, ownership-by-contract, placement/escape analysis, verified cleanup, LLVM emission. Retire obsolete global MECC ownership reconstruction.</td>\n</tr>\n<tr>\n  <td><strong>Module Architecture</strong> (around 1671–1742)</td>\n  <td><strong>REVIEW</strong></td>\n  <td>Explicitly distinguish bootstrap minimal library and production library. Strings/collections are compiler-owned surface; implementation strategies must not leak native pointer syntax.</td>\n</tr>\n<tr>\n  <td><strong>Concurrency</strong> (around 1743–1847)</td>\n  <td><strong>REWRITE EXAMPLES / REVIEW CONTRACTS</strong></td>\n  <td><code>Thread&lt;int&gt;* worker</code> is obsolete ordinary pointer syntax. Replace with <code>Thread&lt;int&gt;</code> owned value or <code>view&lt;...&gt;</code> as needed. Specify transfer and view sharing across threads, mutation exclusivity, and resource cleanup.</td>\n</tr>\n<tr>\n  <td><strong>C ABI and native sources</strong> (around 1848–1907)</td>\n  <td><strong>KEEP + AUDIT</strong></td>\n  <td>Keep explicit trusted adapters, C ABI boundaries and musl/Zig link, no arbitrary ordinary user-space native pointer declarations. Do not imply <code>extern C</code> alone enables trusted capabilities.</td>\n</tr>\n<tr>\n  <td><strong>Toolchain providers</strong> (around 1908–1936)</td>\n  <td><strong>KEEP + CHECK</strong></td>\n  <td>Pin provider versions/rights without making LLVM or Zig implementation details source-level ownership policy.</td>\n</tr>\n<tr>\n  <td><strong>C-to-Clyth translation</strong> (around 1937–2007)</td>\n  <td><strong>RECLASSIFY / REWRITE HIGH PRIORITY</strong></td>\n  <td>Mechanical translation of arbitrary pointer-heavy C into <em>ordinary</em> Clyth is incompatible with no-raw-pointer user space. Either emit trusted native adapter modules or require an explicit reviewed semantic conversion; preserve license/CC provenance. No implied universal translation.</td>\n</tr>\n<tr>\n  <td><strong>Bootstrap direction</strong> (around 2008–2041)</td>\n  <td><strong>REWRITE HIGH PRIORITY</strong></td>\n  <td>Historical <code>Go Bootstrap Seed 0.8.0</code> description conflicts with rewritten small seed, clean source-only builds, Stage 1/2/3, conformance gating, and planned frozen future C++ V1 reference. Version C++ plan as future, not completed.</td>\n</tr>\n<tr>\n  <td><strong>Historical appendix</strong> (around 2042–end)</td>\n  <td><strong>EXPAND</strong></td>\n  <td>Record 0.5 managed references → pointer/MECC → LAEC-OG → value/view/transfer → <code>new</code>-agnostic placement; preserve exact pre-amendment PDF/TeX and reason each ordinary-pointer rule retired.</td>\n</tr>\n</tbody>\n</table>\n<h2 id=\"article-specification-migration-audit-3\" tabindex=\"-1\">Cross-cutting inconsistencies needing explicit decisions</h2>\n<ol>\n<li><strong>Type of construction:</strong> <code>new T(...)</code> for managed object construction; distinguish it from received factory values, transfer results, protocol copies and aggregate/collection literals. Confirm whether <em>all</em> non-primitive by-value struct literals require <code>new</code>, especially inheritance, JSON, inline records and compiler-generated temporary values.</li>\n<li><strong>String versus view:</strong> <code>string</code> is compiler-defined value-like; its source-level <code>view(range)</code> API and any compiler-internal slice need consistent lifetime/copy contracts. Retire <code>string*</code> from ordinary source.</li>\n<li><strong>Constructor versus resource acquisition:</strong> Native handle acquisition through <code>intrinsic_OnFree</code> is independently owned. Placement optimization cannot reorder or discard externally visible acquire/release operations.</li>\n<li><strong>Owned container element types:</strong> Distinguish direct contiguous values, stable-address storage, and borrowed views as <em>operation contracts</em>. Do not universally promise contiguous storage and stable physical addresses in the same API.</li>\n<li><strong>Nullable views:</strong> A nullable but live view may need a defined null check; an expired view is statically invalid and must not be converted into a catchable null-pointer condition.</li>\n<li><strong>Native ABI escape:</strong> A trusted adapter may expose an address only through an explicit pin/borrow/lifetime contract; an arbitrary external C function may retain pointers and must declare that behavior.</li>\n<li><strong>Interop sources:</strong> User-space C source cannot be mechanically translated 1:1 when it depends on arbitrary manual pointer ownership. The accepted destination must be audited intrinsic/native adapter code or redesigned value/view source.</li>\n<li><strong>Specification truthfulness:</strong> No wording should claim complete conformance, full language coverage, C/Rust parity, H2O parity or new C++ seed completion merely because self-hosted bootstrap-profile convergence passed.</li>\n<li><strong>Normative ordering:</strong> Amendment 1 is authoritative, but unresolved older text should not be left as apparently active contradictory rules. Rewrite the identified chapters comprehensively after the implementation's semantic details are settled.</li>\n</ol>\n<h2 id=\"article-specification-migration-audit-4\" tabindex=\"-1\">Recommendation for Astra and the post-implementation editorial pass</h2>\n<p>Treat the new <code>new</code> construction rule as <strong>normative now</strong>. Give Astra the small implementation task described in the accompanying handoff. Keep this audit as the prioritized backlog and freeze the pre-amendment historical sources. After the new compiler implements the construction contract, revise the identified active chapters and website topic pages in one evidence-backed pass, refresh every sample against the public CLI, then regenerate PDF/TeX and the published website. Do not resolve outstanding semantic decisions by guesswork or mutate historical snapshots.</p>\n",
      "keywords": "audit amendment specification new construction physical placement retire rewrite Kite Core IR history",
      "outline": [
        {
          "id": "article-specification-migration-audit-1",
          "title": "Decision now recorded in the active language standard"
        },
        {
          "id": "article-specification-migration-audit-2",
          "title": "Chapter-by-chapter editorial audit"
        },
        {
          "id": "article-specification-migration-audit-3",
          "title": "Cross-cutting inconsistencies needing explicit decisions"
        },
        {
          "id": "article-specification-migration-audit-4",
          "title": "Recommendation for Astra and the post-implementation editorial pass"
        }
      ]
    }
  ],
  "navigation": [
    {
      "section": "Start here",
      "pages": [
        {
          "slug": "overview",
          "label": "Clyth V1.0.0"
        },
        {
          "slug": "getting-started",
          "label": "Install and write Hello World"
        },
        {
          "slug": "why-clyth",
          "label": "Why Clyth exists"
        },
        {
          "slug": "status",
          "label": "Release status and limits"
        }
      ]
    },
    {
      "section": "Language guide",
      "pages": [
        {
          "slug": "language",
          "label": "Learn the language"
        },
        {
          "slug": "basics",
          "label": "Basics and control flow"
        },
        {
          "slug": "types",
          "label": "Types and conversions"
        },
        {
          "slug": "strings",
          "label": "Strings and counted bytes"
        },
        {
          "slug": "functions",
          "label": "Functions and borrowed results"
        },
        {
          "slug": "structs",
          "label": "Structs, methods and protocols"
        },
        {
          "slug": "collections",
          "label": "Collections and sorting"
        },
        {
          "slug": "ownership",
          "label": "Ownership, transfer and failure"
        },
        {
          "slug": "faults",
          "label": "Exceptions and cleanup"
        },
        {
          "slug": "concurrency",
          "label": "Clythroutines and concurrency"
        }
      ]
    },
    {
      "section": "Libraries and packages",
      "pages": [
        {
          "slug": "standard-library",
          "label": "Standard library"
        },
        {
          "slug": "file-io",
          "label": "File I/O and serial devices"
        },
        {
          "slug": "json",
          "label": "JSON"
        },
        {
          "slug": "hashing",
          "label": "Hashing and grouped lookup"
        },
        {
          "slug": "https",
          "label": "HTTP services and TLS"
        },
        {
          "slug": "modules",
          "label": "Source modules and imports"
        },
        {
          "slug": "package-manager",
          "label": "Package management"
        }
      ]
    },
    {
      "section": "Compiler and runtime",
      "pages": [
        {
          "slug": "architecture",
          "label": "Current architecture"
        },
        {
          "slug": "compiler-overview",
          "label": "Compiler and optimizations"
        },
        {
          "slug": "core-ir",
          "label": "Core IR · Kite compiler map"
        },
        {
          "slug": "runtime",
          "label": "Runtime and allocation"
        },
        {
          "slug": "abi",
          "label": "Native ABI and trusted resources"
        },
        {
          "slug": "bootstrap-versioning",
          "label": "Bootstrap and reproducibility"
        }
      ]
    },
    {
      "section": "Tools and evidence",
      "pages": [
        {
          "slug": "distribution",
          "label": "Distribution and installation"
        },
        {
          "slug": "tooling",
          "label": "Diagnostics and editor tooling"
        },
        {
          "slug": "debugging",
          "label": "CDB debugging (experimental)"
        },
        {
          "slug": "benchmarking",
          "label": "Benchmarking and performance"
        },
        {
          "slug": "third-party",
          "label": "Third-party foundations"
        }
      ]
    },
    {
      "section": "Development history",
      "pages": [
        {
          "slug": "development-history",
          "label": "Development history"
        },
        {
          "slug": "ownership-redesign-history",
          "label": "Ownership redesign"
        },
        {
          "slug": "mecc",
          "label": "Historical ownership architectures"
        },
        {
          "slug": "historical-specifications",
          "label": "Historical specifications"
        },
        {
          "slug": "specification-migration-audit",
          "label": "Archived specification migration audit"
        },
        {
          "slug": "v1-0-1-planning",
          "label": "Post-V1 evolution"
        }
      ]
    }
  ]
};
