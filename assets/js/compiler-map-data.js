window.CLYTH_COMPILER_MAP = {
  "stages": [
    {
      "id": "entry",
      "title": "Frontend",
      "subtitle": "Tokenization and symbol resolution",
      "contract": "The compiler reads the trusted prelude and framed module inputs, tokenizes them, specializes declarations and checks signatures.",
      "paths": [
        "compiler/selfhost/compiler.clyth",
        "compiler/selfhost/lexer.clyth",
        "compiler/selfhost/modules.clyth",
        "compiler/selfhost/symbols.clyth",
        "compiler/selfhost/specialize.clyth",
        "compiler/selfhost/constructors.clyth",
        "compiler/selfhost/records.clyth",
        "compiler/selfhost/delegates.clyth",
        "compiler/selfhost/integers.clyth",
        "compiler/selfhost/iteration.clyth"
      ]
    },
    {
      "id": "core",
      "title": "Kite and Core IR",
      "subtitle": "Typed operations and control flow",
      "contract": "Kite queues pure scalar operations inside a basic block. Memory operations, calls and exceptional edges constrain folding and propagation.",
      "paths": [
        "compiler/selfhost/kite.clyth",
        "compiler/selfhost/parser.clyth",
        "compiler/selfhost/loop_ranges.clyth",
        "compiler/selfhost/places.clyth",
        "compiler/selfhost/static_arrays.clyth",
        "compiler/selfhost/packed.clyth",
        "compiler/selfhost/packed_splice.clyth",
        "compiler/selfhost/append_loops.clyth",
        "compiler/selfhost/key_layout.clyth",
        "compiler/selfhost/byte_kernels.clyth"
      ]
    },
    {
      "id": "ownership",
      "title": "LAEC-OG",
      "subtitle": "Ownership, placement and cleanup",
      "contract": "Construction, consumption and view contracts establish ownership. Lifetime checks and cleanup use successful commits, lexical scopes and exception handlers.",
      "paths": [
        "compiler/selfhost/ownership.clyth",
        "compiler/selfhost/lifetimes.clyth",
        "compiler/selfhost/placement.clyth",
        "compiler/selfhost/exceptions.clyth",
        "compiler/selfhost/routines.clyth",
        "compiler/selfhost/captures.clyth",
        "compiler/selfhost/resources.clyth",
        "compiler/selfhost/effects.clyth",
        "compiler/selfhost/frame_fields.clyth",
        "compiler/selfhost/owned_results.clyth"
      ]
    },
    {
      "id": "storage",
      "title": "Storage and specialization",
      "subtitle": "Collection and string operations",
      "contract": "Kite can reuse a validated probe across a preserved path, or select a profitable clone layout when it can establish how the copy is traversed.",
      "paths": [
        "compiler/selfhost/probe.clyth",
        "compiler/selfhost/traversal.clyth",
        "compiler/selfhost/copy_layout.clyth",
        "compiler/selfhost/cluster_copy.clyth",
        "compiler/selfhost/directory_shapes.clyth",
        "compiler/selfhost/directory.clyth",
        "compiler/selfhost/native_spans.clyth",
        "compiler/selfhost/native_nodes.clyth",
        "compiler/selfhost/managed_arrays.clyth",
        "compiler/selfhost/lexical_text.clyth",
        "compiler/selfhost/text_values.clyth",
        "compiler/selfhost/text_arguments.clyth",
        "compiler/selfhost/ordinary_layout.clyth"
      ]
    },
    {
      "id": "output",
      "title": "Native lowering",
      "subtitle": "LLVM and the native ABI",
      "contract": "Lowering emits typed operations, explicit cleanup and ABI calls. The public driver links with the pinned musl toolchain and mimalloc.",
      "paths": [
        "compiler/selfhost/llvm.clyth",
        "compiler/selfhost/native_adapters.clyth",
        "compiler/selfhost/net_adapters.clyth"
      ]
    }
  ],
  "files": {
    "compiler/selfhost/compiler.clyth": {
      "path": "compiler/selfhost/compiler.clyth",
      "title": "compiler",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\nint32 main() {\n    readUnits();\n    scan();\n    if (diagnosticMode) { checkDelimiters(); }\n    collectImports();\n    specialize();\n    reserveRecords();\n    inventory();\n    constructorBindings();\n    verifyLayouts();\n    verifyDirectoryResults();\n    validateSpecializations();\n    prepareByteFactories(); prepareKeyLayouts(); prepareFrameFields(); prepareOwnedResults(); prepareDelegates();\n    return module();\n}",
      "symbols": [
        {
          "name": "main",
          "line": 3
        }
      ],
      "lines": 17,
      "sha256": "d4be767bc57186567c7635e967101b926843717a55bdb3ff97a9803422f6bfd9"
    },
    "compiler/selfhost/lexer.clyth": {
      "path": "compiler/selfhost/lexer.clyth",
      "title": "lexer",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Compiler-owned definitions are a read-only asset of this executable.\nint32 moduleByte(int32 position) {\n    int32 size = trustedLength();\n    if (position < size) {\n        return trustedByte(position);\n    }\n    if (position == size) {\n        return 10;\n    }\n    return sourceByte(framedBytes + position - size - 1);\n}\n\n// Source offsets identify tokens. Symbols carry declared types, independent of spelling.\nvector<int32> starts = new vector<int32>();\nvector<int32> ends = new vector<int32>();\nvector<int32> kinds = new vector<int32>();\nint32 cursor = 0;\nint32 sequence = 0;\nint32 scalar = 1;\nint32 truth = 2;",
      "symbols": [
        {
          "name": "moduleByte",
          "line": 4
        },
        {
          "name": "sourceError",
          "line": 27
        },
        {
          "name": "error",
          "line": 34
        },
        {
          "name": "digit",
          "line": 39
        },
        {
          "name": "letter",
          "line": 46
        },
        {
          "name": "word",
          "line": 62
        },
        {
          "name": "space",
          "line": 69
        },
        {
          "name": "paired",
          "line": 82
        },
        {
          "name": "commentByte",
          "line": 95
        },
        {
          "name": "symbolByte",
          "line": 102
        },
        {
          "name": "parseHexDigit",
          "line": 114
        },
        {
          "name": "characterAt",
          "line": 121
        },
        {
          "name": "scan",
          "line": 142
        },
        {
          "name": "checkDelimiters",
          "line": 232
        },
        {
          "name": "named",
          "line": 264
        },
        {
          "name": "sameName",
          "line": 277
        },
        {
          "name": "accept",
          "line": 293
        },
        {
          "name": "need",
          "line": 301
        },
        {
          "name": "keyword",
          "line": 314
        },
        {
          "name": "checkedNumber",
          "line": 322
        }
      ],
      "lines": 334,
      "sha256": "95e0236ad0e9f135d1c9be8f8ff5b4bc53424d9a95575e22a284e6b997efe3e2"
    },
    "compiler/selfhost/modules.clyth": {
      "path": "compiler/selfhost/modules.clyth",
      "title": "modules",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// The CLI frames verified module inputs independently of Clyth syntax. Offsets\n// in tokens still point into the original sources, including generic templates.\nvector<int32> unitNames = new vector<int32>();\nvector<int32> unitNamesEnd = new vector<int32>();\nvector<int32> unitEnds = new vector<int32>();\nvector<int32> importFrom = new vector<int32>();\nvector<int32> importTo = new vector<int32>();\nbool buildingModule = false;\nbool diagnosticMode=false;\nint32 framedBytes = 0;\nint32 mainUnit = 0;\nint32 headerCursor = 0;\nint32 headerNumber() {\n    int32 n = 0;\n    if (!digit(sourceByte(headerCursor))) { return failAt(0, \"invalid module frame\"); }\n    while (digit(sourceByte(headerCursor))) {\n        int32 next = sourceByte(headerCursor) - 48;\n        if (n > (2147483647 - next) / 10) { return failAt(0, \"oversized module frame\"); }\n        n = n * 10 + next;\n        headerCursor = headerCursor + 1;",
      "symbols": [
        {
          "name": "headerNumber",
          "line": 15
        },
        {
          "name": "readUnits",
          "line": 26
        },
        {
          "name": "unitOf",
          "line": 57
        },
        {
          "name": "imported",
          "line": 67
        },
        {
          "name": "printUnit",
          "line": 72
        },
        {
          "name": "symbolUnit",
          "line": 77
        },
        {
          "name": "importUnit",
          "line": 85
        },
        {
          "name": "visible",
          "line": 110
        },
        {
          "name": "collectImports",
          "line": 125
        },
        {
          "name": "modulePrototype",
          "line": 144
        },
        {
          "name": "externalFunction",
          "line": 153
        },
        {
          "name": "externalParameters",
          "line": 176
        }
      ],
      "lines": 186,
      "sha256": "1cc7e254829eb0ef44dc943c2cf1c397bae5e7685e0302370fecb4992ecc63a8"
    },
    "compiler/selfhost/symbols.clyth": {
      "path": "compiler/selfhost/symbols.clyth",
      "title": "symbols",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\nint32 voidType = 10;\nint32 simpleType(int32 t) {\n    if (named(t,\"int\")) { return scalar; }\n    if (named(t,\"int8\")) { return i8Type; }\n    if (named(t,\"uint8\")) { return u8Type; }\n    if (named(t,\"int16\")) { return i16Type; }\n    if (named(t,\"uint16\")) { return u16Type; }\n    if (named(t,\"int64\")) { return i64Type; }\n    if (named(t,\"uint32\")) { return u32Type; }\n    if (named(t,\"char\")) { return charType; }\n    if (named(t,\"void\")) { return voidType; }\n    if (named(t,\"uintptr\")) { return wide; }\n    if (named(t, \"uint64\")) {\n        return wide;\n    }\n    if (named(t, \"int32\")) {\n        return scalar;\n    }\n    if (named(t, \"bool\")) {\n        return truth;",
      "symbols": [
        {
          "name": "simpleType",
          "line": 4
        },
        {
          "name": "parseType",
          "line": 30
        },
        {
          "name": "findName",
          "line": 75
        },
        {
          "name": "lexicalScopeOf",
          "line": 91
        },
        {
          "name": "top",
          "line": 95
        },
        {
          "name": "ioKind",
          "line": 118
        },
        {
          "name": "reserved",
          "line": 176
        },
        {
          "name": "inventory",
          "line": 191
        },
        {
          "name": "declaration",
          "line": 203
        },
        {
          "name": "addLocal",
          "line": 348
        },
        {
          "name": "diagnoseUnusedScalar",
          "line": 370
        },
        {
          "name": "bindLocal",
          "line": 386
        },
        {
          "name": "binding",
          "line": 404
        },
        {
          "name": "unresolvedName",
          "line": 435
        }
      ],
      "lines": 456,
      "sha256": "d797ea33940c6986d46453974f0b25c5589ac869c0231dfc013dcac47c90e62e"
    },
    "compiler/selfhost/specialize.clyth": {
      "path": "compiler/selfhost/specialize.clyth",
      "title": "specialize",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Specializations have a canonical key of type argument tokens. The original\n// offsets survive substitution for diagnostics and the trusted-source check.\nvector<int32> templateBegin = new vector<int32>();\nvector<int32> templateName = new vector<int32>();\nvector<int32> templateClose = new vector<int32>();\nvector<int32> templateEnd = new vector<int32>();\nvector<int32> specTemplate = new vector<int32>();\nvector<int32> specParent = new vector<int32>();\nvector<int32> specBase = new vector<int32>();\nvector<int32> specLimit = new vector<int32>();\nvector<int32> keyToken = new vector<int32>();\nvector<int32> keyUnit = new vector<int32>();\nvector<int32> nominalNames = new vector<int32>();\nint32 nominalUnit(int32 name) {\n    int32 i = 0;\n    int32 owner = -1;\n    while (i < nominalNames.size()) {\n        if (sameName(nominalNames[i], name)) {\n            if (visible(name, nominalNames[i])) {\n                if (owner >= 0) { return error(\"ambiguous nominal type argument\"); }",
      "symbols": [
        {
          "name": "nominalUnit",
          "line": 16
        },
        {
          "name": "specialTag",
          "line": 37
        },
        {
          "name": "templateAt",
          "line": 41
        },
        {
          "name": "closeAngle",
          "line": 56
        },
        {
          "name": "findTemplates",
          "line": 67
        },
        {
          "name": "keyFor",
          "line": 149
        },
        {
          "name": "trustedSuffix",
          "line": 215
        },
        {
          "name": "vectorSuffix",
          "line": 224
        },
        {
          "name": "vectorMethodNamed",
          "line": 225
        },
        {
          "name": "extensionNamed",
          "line": 226
        },
        {
          "name": "collectVectorMethods",
          "line": 234
        },
        {
          "name": "scheduleVectorMethods",
          "line": 249
        },
        {
          "name": "denseExtension",
          "line": 264
        },
        {
          "name": "lowerApplications",
          "line": 273
        },
        {
          "name": "argumentStart",
          "line": 301
        },
        {
          "name": "representationRegion",
          "line": 317
        },
        {
          "name": "substitute",
          "line": 347
        },
        {
          "name": "specialize",
          "line": 392
        },
        {
          "name": "printSpecialization",
          "line": 458
        },
        {
          "name": "validateSpecializations",
          "line": 486
        },
        {
          "name": "genericDeclarationStart",
          "line": 500
        }
      ],
      "lines": 519,
      "sha256": "e6d7cd44efb4c3ba857be7ca9d8e848563ce27b455f7b73cc209488b77b45e53"
    },
    "compiler/selfhost/constructors.clyth": {
      "path": "compiler/selfhost/constructors.clyth",
      "title": "constructors",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Constructor entry bindings are verified against field and parameter types.\n// A binding attaches the argument descriptor itself. The caller commits its\n// ownership only on the successful edge of the complete constructor.\nvector<int32> fieldArgument = new vector<int32>();\nvector<int32> constructorStart = new vector<int32>();\nvector<int32> argumentOwner = new vector<int32>();\n\nint32 constructorBindings() {\n    int32 i = 0;\n    while (i < fieldName.size()) { fieldArgument.push(0); i = i + 1; }\n    i = 0;\n    while (i < declName.size()) {\n        constructorStart.push(0);\n        if (methodOwner[i] != 0) {\n            if (constructorOf(methodOwner[i]) == i) { verifyConstructorBindings(i); }\n        }\n        i = i + 1;\n    }\n    return 0;\n}",
      "symbols": [
        {
          "name": "constructorBindings",
          "line": 10
        },
        {
          "name": "constructorSource",
          "line": 23
        },
        {
          "name": "verifyConstructorBindings",
          "line": 39
        },
        {
          "name": "consumingArgument",
          "line": 79
        },
        {
          "name": "checkConstructorArguments",
          "line": 98
        },
        {
          "name": "commitConstructor",
          "line": 116
        }
      ],
      "lines": 131,
      "sha256": "3c01baf4a6fe975e9f8cda3cc69305958371c44815b9b64faa98a6f25c24d6b1"
    },
    "compiler/selfhost/records.clyth": {
      "path": "compiler/selfhost/records.clyth",
      "title": "records",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Ordinary aggregates use the same native ABI type table as trusted resources.\n// Only trusted declarations may register a raw acquisition or release.\nvector<int32> fieldName = new vector<int32>();\nvector<int32> privateField = new vector<int32>();\nvector<int32> privateMethod = new vector<int32>();\nvector<int32> fieldType = new vector<int32>();\nvector<int32> copyDeep = new vector<int32>();\nvector<int32> copyShallow = new vector<int32>();\nvector<int32> constructorFn = new vector<int32>();\nvector<int32> cleanupFn = new vector<int32>();\nvector<int32> hashMethod=new vector<int32>();\nvector<int32> equalMethod=new vector<int32>();\nvector<int32> methodOwner = new vector<int32>();\nbool ordinary(int32 t) {\n    t = backingType(t);\n    if (t < 100) { return false; }\n    if (directory(t)) { return false; }\n    return resourceBase[(t - 100) / 4] < 0;\n}\nint32 fieldStart(int32 t) {",
      "symbols": [
        {
          "name": "ordinary",
          "line": 16
        },
        {
          "name": "fieldStart",
          "line": 22
        },
        {
          "name": "recordFields",
          "line": 25
        },
        {
          "name": "fieldLookup",
          "line": 26
        },
        {
          "name": "projectsTo",
          "line": 48
        },
        {
          "name": "copyStrategy",
          "line": 62
        },
        {
          "name": "methodBodyRange",
          "line": 67
        },
        {
          "name": "indexMethodCall",
          "line": 84
        },
        {
          "name": "recordDeclaration",
          "line": 93
        },
        {
          "name": "methodSymbol",
          "line": 239
        },
        {
          "name": "recordFieldAddress",
          "line": 248
        },
        {
          "name": "recordSlotPointer",
          "line": 260
        },
        {
          "name": "fieldLLVMType",
          "line": 266
        },
        {
          "name": "moveStorage",
          "line": 270
        },
        {
          "name": "recordOperation",
          "line": 289
        },
        {
          "name": "recordOperationAt",
          "line": 290
        },
        {
          "name": "recordWrite",
          "line": 334
        },
        {
          "name": "ordinarySlot",
          "line": 409
        },
        {
          "name": "dropFields",
          "line": 419
        },
        {
          "name": "recordLayout",
          "line": 447
        },
        {
          "name": "constructorOf",
          "line": 460
        },
        {
          "name": "fallibleFieldSetup",
          "line": 466
        },
        {
          "name": "constructorParameters",
          "line": 476
        },
        {
          "name": "defineRecord",
          "line": 487
        },
        {
          "name": "fieldAssignment",
          "line": 550
        },
        {
          "name": "reserveRecords",
          "line": 568
        },
        {
          "name": "visitLayout",
          "line": 602
        },
        {
          "name": "verifyLayouts",
          "line": 636
        },
        {
          "name": "methodLookup",
          "line": 645
        },
        {
          "name": "copyProtocol",
          "line": 658
        },
        {
          "name": "inCleanupHook",
          "line": 708
        },
        {
          "name": "smallRecordWidth",
          "line": 715
        }
      ],
      "lines": 723,
      "sha256": "4b38ca38dcbb4787ac0aa3fa90e3191e2a138328e32ba5e187ba4e59053edaeb"
    },
    "compiler/selfhost/delegates.clyth": {
      "path": "compiler/selfhost/delegates.clyth",
      "title": "delegates",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Lower an exact value-forwarding method at its call site. Evaluating the\n// receiver and all actuals comes first. A scalar argument can therefore\n// replace the receiver's child before we project its current address.\n// Ownership, copy and text arguments keep their normal call boundaries.\nvector<int32> delegateTarget=new vector<int32>();\nvector<int32> delegateField=new vector<int32>();\nvector<int32> delegateFlag=new vector<int32>();\n\nint32 recognizeDelegate(int32 fn) {\n    int32 owner=methodOwner[fn]; if (owner==0) { return 0; }\n    if (modulePrototype(fn)) { return 0; }\n    int32 kind=declType[fn]; if (kind!=voidType) { if (!scalarOutcome(kind)) { if (recordResultField(fn)<0) { return 0; } } }\n    int32 p=bodyBegin[fn]+1; int32 end=bodyEnd[fn]-1;\n    if (starts[p]<trustedLength()) {\n        bool transparent=kind==voidType; if (scalarOutcome(kind)) { transparent=true; }\n        if (transparent) {\n            bool contract=localLayoutContract(p);\n            if (named(p,\"intrinsic_PreservesOrdinaryLayout\")) { contract=true; }\n            if (contract) { if (kinds[p+1]==40) { if (kinds[p+2]==41) { if (kinds[p+3]==59) { p=p+4; } } } }\n        }",
      "symbols": [
        {
          "name": "recognizeDelegate",
          "line": 11
        },
        {
          "name": "prepareDelegates",
          "line": 56
        },
        {
          "name": "delegatedReceiver",
          "line": 62
        }
      ],
      "lines": 66,
      "sha256": "4321ed9ee5a11661e4ad9968e3be13d2d8c15254c30180677f8b72b62c2f9019"
    },
    "compiler/selfhost/integers.clyth": {
      "path": "compiler/selfhost/integers.clyth",
      "title": "integers",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Contextual integer literals retain their source magnitude. All arithmetic\n// uses the declared native width, including in specialized record fields.\nint32 i8Type = 11;\nint32 u8Type = 12;\nint32 i16Type = 13;\nint32 u16Type = 14;\nint32 i64Type = 15;\nint32 u32Type = 16;\nint32 charType = 17;\nint32 integerBits(int32 t) {\n    if (t == i8Type) { return 8; }\n    if (t == u8Type) { return 8; }\n    if (t == charType) { return 8; }\n    if (t == i16Type) { return 16; }\n    if (t == u16Type) { return 16; }\n    if (t == scalar) { return 32; }\n    if (t == u32Type) { return 32; }\n    if (t == i64Type) { return 64; }\n    if (t == wide) { return 64; }\n    return 0;",
      "symbols": [
        {
          "name": "integerBits",
          "line": 12
        },
        {
          "name": "signedInteger",
          "line": 24
        },
        {
          "name": "magnitudeLimit",
          "line": 30
        },
        {
          "name": "fitsNumber",
          "line": 41
        },
        {
          "name": "compareDigits",
          "line": 48
        },
        {
          "name": "rememberNumber",
          "line": 62
        },
        {
          "name": "numberKnown",
          "line": 68
        },
        {
          "name": "emitMagnitude",
          "line": 72
        },
        {
          "name": "numberValue",
          "line": 84
        },
        {
          "name": "defaultNumber",
          "line": 95
        },
        {
          "name": "diagnosticType",
          "line": 101
        },
        {
          "name": "typeMismatch",
          "line": 120
        },
        {
          "name": "contextual",
          "line": 127
        },
        {
          "name": "integerCast",
          "line": 136
        },
        {
          "name": "integerDivision",
          "line": 159
        },
        {
          "name": "fixedBinary",
          "line": 182
        },
        {
          "name": "bitwiseValue",
          "line": 199
        },
        {
          "name": "hashScalar",
          "line": 224
        },
        {
          "name": "hashTypedValue",
          "line": 229
        },
        {
          "name": "lowerScalarHash",
          "line": 239
        },
        {
          "name": "storageIndexExpression",
          "line": 261
        },
        {
          "name": "positiveLiteral",
          "line": 280
        },
        {
          "name": "unsignedMultiplyHigh",
          "line": 287
        },
        {
          "name": "fullWordProduct",
          "line": 292
        },
        {
          "name": "productWord",
          "line": 297
        },
        {
          "name": "constructWordProduct",
          "line": 304
        },
        {
          "name": "recordProtocolCall",
          "line": 317
        }
      ],
      "lines": 343,
      "sha256": "1ad159d8c3474777e3b5902ac4d9f3666ca561c1f173b562af4462ccb9d8fcde"
    },
    "compiler/selfhost/iteration.clyth": {
      "path": "compiler/selfhost/iteration.clyth",
      "title": "iteration",
      "status": "production",
      "role": "Tokenization and symbol resolution",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Surface protocols resolve against the receiver's instantiated method table.\n// Synthetic calls enter the ordinary checked-result ABI and effect graph.\nint32 surfaceMethod(int32 t,string member) {\n    int32 i=0;\n    while (i<declName.size()) {\n        if (methodOwner[i]==backingType(t)) { if (named(declName[i],member)) { return i; } }\n        i=i+1;\n    }\n    return -1;\n}\nint32 suppliedArgument=0;\nint32 observedKeySite=0;\nint32 observedKeyValue=0;\nint32 observeRecordPlace(int32 site,int32 kind) {\n    checkCaptures(site,kind,false); currentType=backingType(kind)+1;\n    int32 v=fresh(); result(v); emitText(\"getelementptr i8,ptr \"); managedAddress(site); emitText(\",i64 0\\n\");\n    observedKeyValue=v; observedKeySite=site; return v;\n}\n// A result used as a membership key stays an owner through evaluation of the\n// receiver and the call. Its checked exceptional edges use normal local cleanup.",
      "symbols": [
        {
          "name": "surfaceMethod",
          "line": 5
        },
        {
          "name": "observeRecordPlace",
          "line": 16
        },
        {
          "name": "membershipResult",
          "line": 23
        },
        {
          "name": "sequenceOperand",
          "line": 30
        },
        {
          "name": "sequenceSize",
          "line": 57
        },
        {
          "name": "sequenceLoopIndex",
          "line": 61
        },
        {
          "name": "nextSequenceIndex",
          "line": 65
        },
        {
          "name": "sequenceMembership",
          "line": 68
        },
        {
          "name": "membershipPredicate",
          "line": 92
        },
        {
          "name": "forStatement",
          "line": 138
        }
      ],
      "lines": 175,
      "sha256": "ebf3f30c8a5dc4a4076eef6aea99541b2e33470f6392901207a784aaa9ee7cc5"
    },
    "compiler/selfhost/kite.clyth": {
      "path": "compiler/selfhost/kite.clyth",
      "title": "kite",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Scalar SSA is built per basic block. Only pure typed operations enter this\n// queue. Memory, calls and exceptional edges flush it before crossing a block.\nvector<int32> valueEpoch = new vector<int32>();\nvector<int32> valueKind = new vector<int32>();\nvector<int32> knownInteger = new vector<int32>();\nvector<int32> literalValue = new vector<int32>();\nvector<int32> instruction = new vector<int32>();\nvector<int32> destination = new vector<int32>();\nvector<int32> leftOperand = new vector<int32>();\nvector<int32> rightOperand = new vector<int32>();\nint32 epoch = 0;\nint32 pending = 0;\nint32 beginKiteFunction() {\n    if (pending != 0) {\n        return error(\"unterminated Kite basic block\");\n    }\n    epoch = epoch + 1; currentReturnedCeiling= -2; currentGlobal=0; currentSubtract=0;\n    checkingFunction = true;\n    targetCount = 0;\n    terminated = false;",
      "symbols": [
        {
          "name": "beginKiteFunction",
          "line": 15
        },
        {
          "name": "recordValue",
          "line": 27
        },
        {
          "name": "queueScalar",
          "line": 48
        },
        {
          "name": "kiteInteger",
          "line": 65
        },
        {
          "name": "equalsLiteral",
          "line": 72
        },
        {
          "name": "recordProductCeiling",
          "line": 81
        },
        {
          "name": "kiteBinary",
          "line": 88
        },
        {
          "name": "flushScalar",
          "line": 129
        },
        {
          "name": "trackTarget",
          "line": 161
        },
        {
          "name": "endBlock",
          "line": 182
        },
        {
          "name": "startBlock",
          "line": 193
        },
        {
          "name": "verifyFunction",
          "line": 209
        }
      ],
      "lines": 226,
      "sha256": "f2ddceef2b63234ef4cfd53615bed20553700e55f60ed3137dccc8ec86884963"
    },
    "compiler/selfhost/parser.clyth": {
      "path": "compiler/selfhost/parser.clyth",
      "title": "parser",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\nint32 currentType = 0;\nint32 require(int32 actual, int32 expected) {\n    if (actual != expected) {\n        return typeMismatch(actual,expected);\n    }\n    return 0;\n}\n\nvector<int32> argValues = new vector<int32>();\nint32 argDepth = 0;\nint32 callCount(int32 fn, int32 io) {\n    if (io == 23) { return 0; }\n    if (io >= 19) { return 2; }\n    if (io == 15) {\n        return 3;\n    }\n    if (io == 13) {\n        return 2;\n    }\n    if (io == 14) {",
      "symbols": [
        {
          "name": "require",
          "line": 4
        },
        {
          "name": "callCount",
          "line": 13
        },
        {
          "name": "callType",
          "line": 46
        },
        {
          "name": "separator",
          "line": 92
        },
        {
          "name": "call",
          "line": 96
        },
        {
          "name": "verifyInputBorrow",
          "line": 106
        },
        {
          "name": "readCallArguments",
          "line": 119
        },
        {
          "name": "readArguments",
          "line": 122
        },
        {
          "name": "emitCallArguments",
          "line": 180
        },
        {
          "name": "invoke",
          "line": 198
        },
        {
          "name": "invokeSyntax",
          "line": 201
        },
        {
          "name": "writeDense",
          "line": 315
        },
        {
          "name": "vectorExpr",
          "line": 329
        },
        {
          "name": "atom",
          "line": 452
        },
        {
          "name": "textPostfix",
          "line": 465
        },
        {
          "name": "textPostfixExtent",
          "line": 466
        },
        {
          "name": "primaryValue",
          "line": 509
        },
        {
          "name": "precedence",
          "line": 627
        },
        {
          "name": "opcode",
          "line": 667
        },
        {
          "name": "expression",
          "line": 701
        },
        {
          "name": "block",
          "line": 796
        },
        {
          "name": "store",
          "line": 829
        },
        {
          "name": "statement",
          "line": 843
        },
        {
          "name": "shortCircuit",
          "line": 1032
        }
      ],
      "lines": 1046,
      "sha256": "b19a43f376826c1195c58ac6e3376d41835647d3dd7bd5869df70620f8fba751"
    },
    "compiler/selfhost/loop_ranges.clyth": {
      "path": "compiler/selfhost/loop_ranges.clyth",
      "title": "loop ranges",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Unsigned upper bounds on successful integer results. A bound belongs to an\n// SSA value in one function generation. Only a completed, nonrecursive local\n// summary is imported at a call; every reachable normal return contributes.\nvector<int32> ceilingEpoch=new vector<int32>();\nvector<int32> ceilingValue=new vector<int32>();\nvector<int32> returnedCeiling=new vector<int32>();\nint32 currentReturnedCeiling=0;\n\n// A mask may come from a private i32 global, optionally minus one literal.\n// Its actual unsigned value is checked on loop entry. Only bodies verified\n// to leave that storage alone may use the resulting predicated upper bound.\nvector<int32> maskEpoch=new vector<int32>();\nvector<int32> maskGlobal=new vector<int32>();\nvector<int32> maskSubtract=new vector<int32>();\nvector<int32> maskExact=new vector<int32>();\nvector<int32> returnedGlobal=new vector<int32>();\nvector<int32> returnedSubtract=new vector<int32>();\nvector<int32> rangeReaders=new vector<int32>();\nint32 currentGlobal=0;\nint32 currentSubtract=0;",
      "symbols": [
        {
          "name": "maskRoot",
          "line": 25
        },
        {
          "name": "rangeMask",
          "line": 29
        },
        {
          "name": "copyMask",
          "line": 34
        },
        {
          "name": "arithmeticReader",
          "line": 38
        },
        {
          "name": "unsignedCeiling",
          "line": 72
        },
        {
          "name": "setCeiling",
          "line": 82
        },
        {
          "name": "observeReturnCeiling",
          "line": 87
        },
        {
          "name": "scalarLoopBody",
          "line": 116
        },
        {
          "name": "scalarLoopTail",
          "line": 119
        },
        {
          "name": "invariantAccessRoot",
          "line": 150
        },
        {
          "name": "guardLoopExtent",
          "line": 172
        },
        {
          "name": "guardCoversRead",
          "line": 213
        },
        {
          "name": "emitWhileTest",
          "line": 225
        },
        {
          "name": "countedDirectory",
          "line": 240
        },
        {
          "name": "emitClippedDirectory",
          "line": 274
        },
        {
          "name": "emitWhile",
          "line": 290
        }
      ],
      "lines": 324,
      "sha256": "5d9e52a4b3cd612b6359016a8091a91dfe4f8d12334a5c2de12f50e5bedc791e"
    },
    "compiler/selfhost/places.clyth": {
      "path": "compiler/selfhost/places.clyth",
      "title": "places",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Kite place operands. A local binding, an aggregate field and a checked\n// element slot are three address forms of the same typed storage operand.\n// The consumer determines whether a load observes storage or materializes an\n// independent value. Scalar loads cannot carry ownership.\nint32 placeBinding=1;\nint32 placeField=2;\nint32 placeElement=3;\nint32 argumentPlaceEnd=0;\nint32 comparisonPlaceEnd=0;\nint32 argumentPlaceCallee=0;\nbool privateArgumentPlace=false;\n\n// A local predicate is the complete effect contract for these operations.\n// The failing predecessor alone records the diagnostic and unwinds. An\n// empty diagnostic means the operation has already reported its failure.\nint32 kiteRequire(int32 valid,string diagnostic) {\n    if (inCleanupHook()) { return error(\"cleanup hook contains a potentially failing operation\"); }\n    int32 pass=fresh(); int32 fail=fresh();\n    conditional(valid,pass,fail); label(fail);\n    if (textByte(diagnostic,0)>=0) {",
      "symbols": [
        {
          "name": "kiteRequire",
          "line": 18
        },
        {
          "name": "kiteCheckIndex",
          "line": 27
        },
        {
          "name": "kiteRequirePointer",
          "line": 33
        },
        {
          "name": "kiteDirectorySlot",
          "line": 37
        },
        {
          "name": "directorySlotAddress",
          "line": 41
        },
        {
          "name": "kiteLoadPlace",
          "line": 47
        },
        {
          "name": "finishPlaceEffects",
          "line": 72
        },
        {
          "name": "observingCall",
          "line": 90
        },
        {
          "name": "observingOperandCall",
          "line": 99
        },
        {
          "name": "kiteStableOperands",
          "line": 110
        },
        {
          "name": "kiteObservesPlace",
          "line": 145
        },
        {
          "name": "projectionEnd",
          "line": 163
        },
        {
          "name": "comparisonEnd",
          "line": 184
        },
        {
          "name": "placeArgumentEnd",
          "line": 196
        },
        {
          "name": "kiteBorrowBindingArgument",
          "line": 218
        },
        {
          "name": "kiteBindPlace",
          "line": 229
        },
        {
          "name": "enterPlace",
          "line": 238
        },
        {
          "name": "leavePlace",
          "line": 241
        },
        {
          "name": "checkPlaceDestruction",
          "line": 242
        },
        {
          "name": "kiteFieldPlace",
          "line": 251
        },
        {
          "name": "kiteIndexedPlace",
          "line": 258
        },
        {
          "name": "kiteElementOperation",
          "line": 265
        },
        {
          "name": "storageAccess",
          "line": 290
        },
        {
          "name": "storageDomains",
          "line": 299
        }
      ],
      "lines": 308,
      "sha256": "d27dd21689a2e0a4f3938592ae62b97482fba7527251855bf5dd0cb27805e340"
    },
    "compiler/selfhost/static_arrays.clyth": {
      "path": "compiler/selfhost/static_arrays.clyth",
      "title": "static arrays",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A scalar array literal at module scope has static storage duration. Its\n// descriptor cannot be consumed or resized. Copying it produces independent\n// owned storage; writes through a view address its original elements.\nint32 arrayConstant(int32 item,bool write) {\n    int32 token=cursor;\n    if (item==textType) {\n        need(3);\n        if (write) { emitText(\"ptr @lit\"); emitNumber(token); }\n        return 0;\n    }\n    if (item==truth) {\n        if (keyword(\"true\")) { if (write) { emitText(\"i1 true\"); } return 0; }\n        if (!keyword(\"false\")) { return error(\"expected constant boolean array element\"); }\n        if (write) { emitText(\"i1 false\"); }\n        return 0;\n    }\n    if (item==charType) {\n        if (accept(4)) {\n            if (write) { emitText(\"i8 \"); emitNumber(characterAt(starts[token])); }\n            return 0;",
      "symbols": [
        {
          "name": "arrayConstant",
          "line": 6
        },
        {
          "name": "readStaticArray",
          "line": 30
        },
        {
          "name": "emitStaticArray",
          "line": 43
        },
        {
          "name": "localArrayExtent",
          "line": 56
        },
        {
          "name": "stackArrayName",
          "line": 81
        },
        {
          "name": "initializeStackArray",
          "line": 82
        },
        {
          "name": "pureTextProjection",
          "line": 105
        },
        {
          "name": "readOnlyLiteralTable",
          "line": 127
        },
        {
          "name": "literalRowType",
          "line": 168
        },
        {
          "name": "emitLiteralDirectories",
          "line": 171
        },
        {
          "name": "immutableTextElement",
          "line": 185
        }
      ],
      "lines": 204,
      "sha256": "5c71b5ab70e91fd0974177d241daec050f2017ca72e2e8afeeed18dd8a5e6731"
    },
    "compiler/selfhost/packed.clyth": {
      "path": "compiler/selfhost/packed.clyth",
      "title": "packed",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Dense arrays and vectors use the same native descriptor. Only vectors\n// expose mutating length operations. Primitive/counted-string elements do\n// not own descriptors; managed elements use the stable-object directory.\nint32 byteVector = 18;\nvector<int32> denseTypes = new vector<int32>();\nbool fixedArray(int32 kind) {\n    if (kind < 20) { return false; }\n    if (kind >= 100) { return false; }\n    return kind % 4 == 2;\n}\nbool denseVector(int32 kind) {\n    if (kind == vectorType) { return true; }\n    if (kind == byteVector) { return true; }\n    if (kind >= 20) { if (kind < 100) { return kind % 2 == 0; } }\n    return false;\n}\nint32 denseItem(int32 kind) {\n    if (kind == vectorType) { return scalar; }\n    if (kind == byteVector) { return u8Type; }\n    return (kind-20)/4;",
      "symbols": [
        {
          "name": "fixedArray",
          "line": 8
        },
        {
          "name": "denseVector",
          "line": 13
        },
        {
          "name": "denseItem",
          "line": 19
        },
        {
          "name": "denseKind",
          "line": 24
        },
        {
          "name": "denseCode",
          "line": 34
        },
        {
          "name": "denseWidth",
          "line": 39
        },
        {
          "name": "denseSymbol",
          "line": 44
        },
        {
          "name": "denseDefault",
          "line": 49
        },
        {
          "name": "packedOperations",
          "line": 53
        },
        {
          "name": "emitArrayInitialization",
          "line": 73
        },
        {
          "name": "denseGrowthDefinition",
          "line": 120
        },
        {
          "name": "emitDensePush",
          "line": 135
        },
        {
          "name": "emitDenseOperations",
          "line": 170
        },
        {
          "name": "denseStorageOperations",
          "line": 296
        },
        {
          "name": "denseRangeOperations",
          "line": 329
        },
        {
          "name": "checkedDenseSlot",
          "line": 412
        },
        {
          "name": "denseHeaderField",
          "line": 418
        },
        {
          "name": "loadStorage",
          "line": 422
        },
        {
          "name": "nativeLoad",
          "line": 425
        },
        {
          "name": "appendDense",
          "line": 426
        },
        {
          "name": "checkedDensePush",
          "line": 430
        },
        {
          "name": "takeDense",
          "line": 436
        },
        {
          "name": "denseDropSymbol",
          "line": 451
        },
        {
          "name": "denseSwapElements",
          "line": 458
        },
        {
          "name": "exchangeLocal",
          "line": 463
        },
        {
          "name": "denseScanDefinition",
          "line": 478
        },
        {
          "name": "emitApplyOrder",
          "line": 536
        },
        {
          "name": "applySlotOrder",
          "line": 554
        }
      ],
      "lines": 562,
      "sha256": "5c1a0638a61a0f3793a35520ee223d8b4b8cf68218f39fe897eedaee9fc717d3"
    },
    "compiler/selfhost/packed_splice.clyth": {
      "path": "compiler/selfhost/packed_splice.clyth",
      "title": "packed splice",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// SPDX-FileCopyrightText: Jackson L. Allan, copyright (c) 2022–2025 (LICENSE); 2022–2024 (cc.h)\n// Provenance (cc): CC contiguous-vector range insertion and removal in the existing emitted dense splice operations. Alias preparation, fallible copy transactions, Clyth cleanup and LLVM emission are Clyth-specific. This predates the STC/M*LIB experiment.\n// See ExternalLicenses.json for revisions, original notices and license texts.\n// Derived from Convenient Containers (CC), Jackson L. Allan, MIT.\n// Range insertion and removal lowered to checked native operations. See ExternalLicenses.json and THIRD_PARTY_PROVENANCE.md.\n// CC contiguous-vector range insertion and removal. Prepare independent\n// text owners and aliased ranges before reallocating. After reserve succeeds,\n// one overlapping move publishes the new range and retires erased values.\nint32 denseSpliceDefinition() {\n    emitText(\"define internal void @dense.shrink(ptr %v,i64 %width) {\\n\");\n    emitText(\"  %n = call i32 @dir.size(ptr %v)\\n  %c = getelementptr {ptr,i32,i32},ptr %v,i32 0,i32 2\\n\");\n    emitText(\"  %cap = load i32,ptr %c\\n  %same = icmp eq i32 %cap,%n\\n  br i1 %same,label %exit,label %trim\\ntrim:\\n\");\n    emitText(\"  %p = load ptr,ptr %v\\n  %empty = icmp eq i32 %n,0\\n  br i1 %empty,label %clear,label %resize\\nclear:\\n\");\n    emitText(\"  call void @free(ptr %p)\\n  br label %commit\\nresize:\\n  %w = zext i32 %n to i64\\n  %sz = mul i64 %w,%width\\n\");\n    emitText(\"  %new = call ptr @realloc(ptr %p,i64 %sz)\\n  %ok = icmp ne ptr %new,null\\n  br i1 %ok,label %commit,label %fail\\n\");\n    emitText(\"fail:\\n  call void @clyth_acquire_failed()\\n  br label %exit\\ncommit:\\n  %data = phi ptr [null,%clear],[%new,%resize]\\n\");\n    emitText(\"  store ptr %data,ptr %v\\n  store i32 %n,ptr %c\\n  br label %exit\\nexit:\\n  ret void\\n}\\n\");\n    emitText(\"define internal i1 @dense.splice(ptr %v,i32 %at,i32 %remove,ptr %source,i32 %add,i64 %width,i1 %text) {\\n\");\n    emitText(\"entry:\\n\");\n    emitText(\"  %n = call i32 @dir.size(ptr %v)\\n\");",
      "symbols": [
        {
          "name": "denseSpliceDefinition",
          "line": 11
        },
        {
          "name": "emitSplice",
          "line": 113
        },
        {
          "name": "spliceNumber",
          "line": 121
        },
        {
          "name": "editDenseRange",
          "line": 124
        },
        {
          "name": "singleInsertDefinition",
          "line": 157
        }
      ],
      "lines": 163,
      "sha256": "1bd7eba3f6f7ff8fca272c8ec5c8f297b2814056229c914a9e75a1dc505974cd"
    },
    "compiler/selfhost/append_loops.clyth": {
      "path": "compiler/selfhost/append_loops.clyth",
      "title": "append loops",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A counted append can commit its length once if all intervening work is\n// total integer computation and cannot observe the vector. A capacity miss\n// runs the original body and retains the exact allocation/failure order.\nint32 appendCounter=0;\nint32 appendLimit=0;\nint32 appendReceiver=0;\nint32 appendPiece=0;\nint32 batchVector=0;\nint32 batchBase=0;\nint32 batchFirst=0;\nint32 batchSize=0;\n\nbool appendScalarName(int32 tok) {\n    int32 local=findLocal(tok);\n    if (local>=0) { return integerBits(localType[local])!=0; }\n    int32 decl=top(tok); if (decl<0) { return false; }\n    if (declKind[decl]!=2) { return false; } return integerBits(declType[decl])!=0;\n}\nbool totalAppendOperand(int32 tok) {\n    int32 k=kinds[tok];",
      "symbols": [
        {
          "name": "appendScalarName",
          "line": 15
        },
        {
          "name": "totalAppendOperand",
          "line": 21
        },
        {
          "name": "countedHeader",
          "line": 36
        },
        {
          "name": "endsWithUnitStep",
          "line": 57
        },
        {
          "name": "countedAppend",
          "line": 63
        },
        {
          "name": "batchScalar",
          "line": 94
        },
        {
          "name": "emitBatchElement",
          "line": 98
        },
        {
          "name": "emitTextAppendLoop",
          "line": 106
        },
        {
          "name": "emitBatchLoop",
          "line": 124
        },
        {
          "name": "spanAppendHeader",
          "line": 165
        },
        {
          "name": "emitSpanAppendLoop",
          "line": 181
        },
        {
          "name": "appendWindowDefinition",
          "line": 195
        }
      ],
      "lines": 215,
      "sha256": "88573d50cc09e31d2fdf3f882fb0de847cb91a824ab1f30de01732e7d4c13b40"
    },
    "compiler/selfhost/key_layout.clyth": {
      "path": "compiler/selfhost/key_layout.clyth",
      "title": "key layout",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A bucket always preserves the hash of the key supplied at insertion.\n// Recompute it from the stored record only when that value is independently\n// recoverable after every operation the table can apply to the key.\nvector<int32> privateRowWidth=new vector<int32>();\nvector<int32> storedHashField=new vector<int32>();\n\nint32 scalarMember(int32 t,int32 name) {\n    int32 i=fieldStart(t); int32 end=i+recordFields(t);\n    while (i<end) { if (sameName(fieldName[i],name)) { return i; } i=i+1; }\n    return -1;\n}\nbool methodEnd(int32 at,int32 end) {\n    if (at<end) { if (kinds[at]==59) { at=at+1; } } return at==end;\n}\n// Only a fresh value initialized by direct member copies can use this proof.\n// Code with hooks, indirect stores, conversion calls or a changed key retains\n// the published hash. Normal language checks still validate each method body.\nbool copiesMember(int32 t,int32 fn,int32 field) {\n    int32 p=bodyBegin[fn]+1; int32 end=bodyEnd[fn]-1;\n    if (p+8>=end) { return false; }",
      "symbols": [
        {
          "name": "scalarMember",
          "line": 9
        },
        {
          "name": "methodEnd",
          "line": 14
        },
        {
          "name": "copiesMember",
          "line": 20
        },
        {
          "name": "comparesKeyMember",
          "line": 47
        },
        {
          "name": "plainRecordFields",
          "line": 60
        },
        {
          "name": "projectedKey",
          "line": 70
        },
        {
          "name": "compactRecordWidth",
          "line": 87
        },
        {
          "name": "prepareKeyLayouts",
          "line": 97
        },
        {
          "name": "rowInlineWidth",
          "line": 104
        },
        {
          "name": "storedRowPointer",
          "line": 110
        },
        {
          "name": "dropIndirectRow",
          "line": 114
        },
        {
          "name": "storedRowPlace",
          "line": 119
        },
        {
          "name": "storedRowDrop",
          "line": 136
        },
        {
          "name": "storedRowResult",
          "line": 143
        }
      ],
      "lines": 159,
      "sha256": "450d3dbf0501cd3ef2a2621421dec4cdc53de68992a9224255e1fe656c2d20d8"
    },
    "compiler/selfhost/byte_kernels.clyth": {
      "path": "compiler/selfhost/byte_kernels.clyth",
      "title": "byte kernels",
      "status": "production",
      "role": "Typed operations and control flow",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT AND Apache-2.0\n// SPDX-FileCopyrightText: Ash Vardanian and StringZilla contributors. See the original CITATION.cff, DOI 10.5281/zenodo.21472333.\n// Provenance (stringzilla): Checked long byte equality and aligned fill derived from compare/haswell.h and memory/haswell.h. Portable LLVM vector lowering and terminal overlap.\n// See ExternalLicenses.json for revisions, original notices and license texts.\n// Clyth adaptation of StringZilla v5.3.2 by Ash Vardanian, Apache-2.0.\n// compare/haswell.h and memory/haswell.h at 3cd0f9bcab97912dd36ca4ca4253f1f46b33ef8e.\n// Portable LLVM vectors operate only within the supplied spans. The final\n// overlapping block handles unaligned tails without reading or writing padding.\n// Full attribution is in ExternalLicenses.json and the application notices.\nint32 emitLongByteEquality() {\n    emitText(\"define internal i1 @bytes.equal.long(ptr %a,ptr %b,i64 %len) {\\n  %last = sub nuw i64 %len,32\\n  br label %loop\\n\");\n    emitText(\"loop:\\n  %i = phi i64 [0,%0],[%next,%advance]\\n  %ap = getelementptr i8,ptr %a,i64 %i\\n  %bp = getelementptr i8,ptr %b,i64 %i\\n  %x = load <32 x i8>,ptr %ap,align 1\\n  %y = load <32 x i8>,ptr %bp,align 1\\n  %cmp = icmp eq <32 x i8> %x,%y\\n  %bits = bitcast <32 x i1> %cmp to i32\\n  %all = icmp eq i32 %bits,-1\\n  br i1 %all,label %matched,label %no\\n\");\n    emitText(\"matched:\\n  %done = icmp eq i64 %i,%last\\n  br i1 %done,label %yes,label %advance\\n\");\n    emitText(\"advance:\\n  %inc = add nuw i64 %i,32\\n  %past = icmp ugt i64 %inc,%last\\n  %next = select i1 %past,i64 %last,i64 %inc\\n  br label %loop\\n\");\n    emitText(\"no:\\n  ret i1 false\\n\");\n    emitText(\"yes:\\n  ret i1 true\\n}\\n\");\n    return 0;\n}\n\nint32 emitDynamicByteFill() {\n    emitText(\"define internal void @bytes.fill(ptr %p,i8 %byte,i64 %len) {\\n  %small = icmp ult i64 %len,64\\n  br i1 %small,label %ordinary,label %big\\n\");",
      "symbols": [
        {
          "name": "emitLongByteEquality",
          "line": 11
        },
        {
          "name": "emitDynamicByteFill",
          "line": 21
        }
      ],
      "lines": 28,
      "sha256": "e1d9e2d9065f0928acec867261d0deab15b7e2046ae0f8834646a4da9dd87149"
    },
    "compiler/selfhost/ownership.clyth": {
      "path": "compiler/selfhost/ownership.clyth",
      "title": "ownership",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Each owner names a construction site in this activation. A transfer changes\n// the owner binding. A view retains the site's address without acquiring cleanup.\nint32 viewType = 5;\nvector<int32> localStorage = new vector<int32>();\nint32 findLocal(int32 n) {\n    int32 i = liveLocals;\n    while (i > 0) {\n        i = i - 1;\n        if (sameName(n, localName[i])) {\n            return i;\n        }\n    }\n    return -1;\n}\n\nint32 managedAddress(int32 site) {\n    if (site < 0) {\n        return globalSlot(0 - site - 1);\n    }\n    emitText(\"%o\");",
      "symbols": [
        {
          "name": "findLocal",
          "line": 7
        },
        {
          "name": "managedAddress",
          "line": 18
        },
        {
          "name": "storageType",
          "line": 26
        },
        {
          "name": "newStorage",
          "line": 37
        },
        {
          "name": "liveSite",
          "line": 56
        },
        {
          "name": "releaseSite",
          "line": 70
        },
        {
          "name": "dropPayload",
          "line": 75
        },
        {
          "name": "dropLocals",
          "line": 94
        },
        {
          "name": "failureEdge",
          "line": 110
        },
        {
          "name": "scalarResultEdge",
          "line": 114
        },
        {
          "name": "checkCallOutcome",
          "line": 121
        },
        {
          "name": "constructionResult",
          "line": 133
        },
        {
          "name": "initializerEdge",
          "line": 138
        },
        {
          "name": "failureWithDescriptor",
          "line": 141
        },
        {
          "name": "emitFailureExit",
          "line": 158
        },
        {
          "name": "failureReturn",
          "line": 176
        },
        {
          "name": "ownedInit",
          "line": 204
        },
        {
          "name": "placeInit",
          "line": 205
        },
        {
          "name": "copyOwnedSite",
          "line": 410
        },
        {
          "name": "ownedDecl",
          "line": 457
        },
        {
          "name": "replace",
          "line": 486
        }
      ],
      "lines": 505,
      "sha256": "08bb0ce53704beb93449ec8bed327c55c0e76b9da223ef657cad4e3beb619366"
    },
    "compiler/selfhost/lifetimes.clyth": {
      "path": "compiler/selfhost/lifetimes.clyth",
      "title": "lifetimes",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// An address used in LLVM and the storage that keeps it alive are separate.\n// Each derived site has a finite set of possible allocation origins. Facts\n// belong to one function activation. No origin tag is emitted at runtime.\nvector<int32> originSite = new vector<int32>();\nvector<int32> originLeaf = new vector<int32>();\nint32 origins = 0;\nint32 syntheticSites = 0;\nint32 symbolicSite() {\n    syntheticSites = syntheticSites + 1;\n    return kinds.size() + syntheticSites;\n}\nint32 addOrigin(int32 site, int32 leaf) {\n    int32 i = origins;\n    while (i > 0) {\n        i = i - 1;\n        if (originSite[i] == site) {\n            if (originLeaf[i] == leaf) { return 0; }\n        }\n    }\n    if (origins == originSite.size()) {",
      "symbols": [
        {
          "name": "symbolicSite",
          "line": 10
        },
        {
          "name": "addOrigin",
          "line": 14
        },
        {
          "name": "onSide",
          "line": 38
        },
        {
          "name": "markSide",
          "line": 46
        },
        {
          "name": "mergeSides",
          "line": 53
        },
        {
          "name": "separateOwners",
          "line": 72
        },
        {
          "name": "includeOrigins",
          "line": 82
        },
        {
          "name": "hasOrigin",
          "line": 98
        },
        {
          "name": "mayAlias",
          "line": 109
        },
        {
          "name": "diagnosticSpan",
          "line": 124
        },
        {
          "name": "endLifetime",
          "line": 133
        },
        {
          "name": "formalOrigin",
          "line": 184
        },
        {
          "name": "verifyReturnView",
          "line": 198
        },
        {
          "name": "viewAddress",
          "line": 213
        },
        {
          "name": "includeMembers",
          "line": 221
        },
        {
          "name": "fieldLeaf",
          "line": 253
        },
        {
          "name": "fieldOrigins",
          "line": 269
        },
        {
          "name": "adoptField",
          "line": 283
        }
      ],
      "lines": 309,
      "sha256": "2f1cb9bb4b4a1640e4c4a8119e6a0155f5dbc281622b2b703cd54f7f6e387bf6"
    },
    "compiler/selfhost/placement.clyth": {
      "path": "compiler/selfhost/placement.clyth",
      "title": "placement",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Ownership sites are established before all their consumers are known.\n// Each construct and descriptor release has a CFG edge whose target is\n// lowered once all successful adoption/transfer operations are available.\n// Only native field/directory adoption requires independent stable storage.\nvector<int32> storageSites = new vector<int32>();\nvector<int32> storageTypes = new vector<int32>();\nvector<int32> placeEntry = new vector<int32>();\nvector<int32> placeResume = new vector<int32>();\nvector<int32> arrayStackCount = new vector<int32>();\nint32 arrayFrameBytes=0;\nvector<int32> stableStorage = new vector<int32>();\nvector<int32> unwindHandler=new vector<int32>();\nvector<int32> unwindTextBegin=new vector<int32>();\nvector<int32> unwindTextEnd=new vector<int32>();\nvector<int32> unwindHead = new vector<int32>();\nvector<int32> unwindEnd = new vector<int32>();\nvector<int32> unwindOwner = new vector<int32>();\nvector<int32> unwindKind = new vector<int32>();\nvector<int32> disposeIndex = new vector<int32>();\nvector<int32> disposeEntry = new vector<int32>();",
      "symbols": [
        {
          "name": "planPut",
          "line": 28
        },
        {
          "name": "storageIndex",
          "line": 32
        },
        {
          "name": "stableAddress",
          "line": 40
        },
        {
          "name": "rememberUnwind",
          "line": 45
        },
        {
          "name": "constructStorage",
          "line": 51
        },
        {
          "name": "releaseDescriptor",
          "line": 78
        },
        {
          "name": "lowerPlacement",
          "line": 89
        }
      ],
      "lines": 131,
      "sha256": "80dde689e8e0c4dd5830d83be5c3091cdb0b380907c06d709edebda9094d244e"
    },
    "compiler/selfhost/exceptions.clyth": {
      "path": "compiler/selfhost/exceptions.clyth",
      "title": "exceptions",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Nominal identities are qualified by the declaring module. Table indices\n// never cross the binary boundary: separately compiled modules match bytes.\nvector<int32> exceptionNames=new vector<int32>();\nvector<int32> exceptionParents=new vector<int32>();\nint32 exceptionMember(int32 token,int32 parent) {\n    int32 found= -1;\n    int32 i=0;\n    while (i<exceptionNames.size()) {\n        if (exceptionParents[i]==parent) { if (sameName(token,exceptionNames[i])) {\n            if (visible(token,exceptionNames[i])) {\n                if (found>=0) { return error(\"ambiguous exception category\"); }\n                found=i;\n            }\n        } }\n        i=i+1;\n    }\n    return found;\n}\nint32 exceptionDeclaration(int32 parent) {\n    int32 token=need(1);",
      "symbols": [
        {
          "name": "exceptionMember",
          "line": 7
        },
        {
          "name": "exceptionDeclaration",
          "line": 21
        },
        {
          "name": "exceptionPath",
          "line": 34
        },
        {
          "name": "exceptionPathBytes",
          "line": 43
        },
        {
          "name": "exceptionConstants",
          "line": 59
        },
        {
          "name": "handlerBase",
          "line": 75
        },
        {
          "name": "handlerLabel",
          "line": 79
        },
        {
          "name": "raiseStatement",
          "line": 83
        },
        {
          "name": "caughtRecordType",
          "line": 104
        },
        {
          "name": "bindCaught",
          "line": 112
        },
        {
          "name": "tryStatement",
          "line": 125
        }
      ],
      "lines": 163,
      "sha256": "0eb2764e0263f49aa3f703cde6c270e3d4dff4b322451c1092101f6ce3e5f83c"
    },
    "compiler/selfhost/routines.clyth": {
      "path": "compiler/selfhost/routines.clyth",
      "title": "routines",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Typed native completion entries share the normal language-call ABI.\nbool routineFunction(int32 fn) {\n    if (fn<0) { return false; }\n    int32 n=declName[fn];\n    if (n==0) { return false; }\n    return named(n-1,\"clythroutine\");\n}\nbool routineHandle(int32 t) {\n    if (!ordinary(t)) { return false; }\n    int32 name=resourceName[(backingType(t)-100)/4];\n    if (starts[name]>=trustedLength()) { return false; }\n    return named(name,\"Routine\");\n}\n// Keep the descriptor in lexical cleanup even when short-circuiting skips\n// a join. Losing access to the handle must never discard the native join.\nvector<int32> joinedRoutine=new vector<int32>();\nint32 observeJoin(int32 local) {\n    while (joinedRoutine.size()<=local) { joinedRoutine.push(0); }\n    joinedRoutine[local]=1; return 0;\n}",
      "symbols": [
        {
          "name": "routineFunction",
          "line": 4
        },
        {
          "name": "routineHandle",
          "line": 10
        },
        {
          "name": "observeJoin",
          "line": 19
        },
        {
          "name": "replaceRoutineExecution",
          "line": 27
        },
        {
          "name": "collectNestedRoutines",
          "line": 81
        },
        {
          "name": "joinOwner",
          "line": 109
        },
        {
          "name": "ownedRoutineDirectory",
          "line": 118
        },
        {
          "name": "isRoutineJoin",
          "line": 126
        },
        {
          "name": "independentRoutineType",
          "line": 132
        },
        {
          "name": "routineValueType",
          "line": 154
        },
        {
          "name": "prepareRoutineArguments",
          "line": 161
        },
        {
          "name": "launchRoutine",
          "line": 193
        },
        {
          "name": "routineArgName",
          "line": 218
        },
        {
          "name": "emitRoutineEntries",
          "line": 219
        },
        {
          "name": "emitRoutineJoin",
          "line": 290
        },
        {
          "name": "admittedRoutineInput",
          "line": 314
        },
        {
          "name": "independentScalarStatement",
          "line": 336
        },
        {
          "name": "loanInterference",
          "line": 360
        },
        {
          "name": "requireAdjacentJoin",
          "line": 364
        },
        {
          "name": "joinsOnDrop",
          "line": 392
        },
        {
          "name": "dropChecked",
          "line": 413
        }
      ],
      "lines": 444,
      "sha256": "2239eb870a35d4fd1520f4165a7302665259f31ab35c0d1c5e7f2be3c5f75777"
    },
    "compiler/selfhost/captures.clyth": {
      "path": "compiler/selfhost/captures.clyth",
      "title": "captures",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// View fields are native pointers. Their definite initialization and backing\n// dependencies are function-local proof facts, including for copied records.\nvector<int32> captureOwner = new vector<int32>();\nvector<int32> captureField = new vector<int32>();\nvector<int32> captureTarget = new vector<int32>();\nvector<int32> captureValid = new vector<int32>();\nvector<int32> formalLeaves = new vector<int32>();\nint32 captures = 0;\nint32 formals = 0;\nbool carriesViews(int32 t) {\n    if (!ordinary(t)) { return false; }\n    int32 i = fieldStart(t);\n    int32 end = i + recordFields(t);\n    while (i < end) {\n        if (isBorrow(fieldType[i])) { return true; }\n        i = i + 1;\n    }\n    return false;\n}\nint32 setCapture(int32 owner, int32 field, int32 target) {",
      "symbols": [
        {
          "name": "carriesViews",
          "line": 12
        },
        {
          "name": "setCapture",
          "line": 22
        },
        {
          "name": "representedField",
          "line": 44
        },
        {
          "name": "checkCaptures",
          "line": 60
        },
        {
          "name": "enterFormal",
          "line": 74
        },
        {
          "name": "captureLoad",
          "line": 88
        },
        {
          "name": "attachPath",
          "line": 97
        },
        {
          "name": "callBacking",
          "line": 128
        },
        {
          "name": "composeCapturedCopy",
          "line": 141
        },
        {
          "name": "allowFormalLeaf",
          "line": 156
        }
      ],
      "lines": 161,
      "sha256": "0a1facebfa946e42e3c514cf2b40b6688fa1e495520b3c250c16fb77fa3b943e"
    },
    "compiler/selfhost/resources.clyth": {
      "path": "compiler/selfhost/resources.clyth",
      "title": "resources",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Trusted native contracts are accepted only in the compiler-embedded library.\n// Each ABI pair authorizes one owned, nullable int32 allocation and its\n// nonthrowing, nonretaining release. Signatures alone never supply this fact.\nvector<int32> foreignName = new vector<int32>();\nvector<int32> foreignPair = new vector<int32>();\nvector<int32> foreignRole = new vector<int32>();\nvector<int32> resourceName = new vector<int32>();\nvector<int32> resourceBase = new vector<int32>();\nvector<int32> resourceCount = new vector<int32>();\nvector<int32> fieldKind = new vector<int32>();\nvector<int32> nativeViews = new vector<int32>();\nvector<int32> nativeField = new vector<int32>();\nvector<int32> releaseOrder = new vector<int32>();\nvector<int32> acquireName = new vector<int32>();\nvector<int32> releaseName = new vector<int32>();\nint32 trusted() {\n    if (starts[cursor] >= trustedLength()) {\n        return error(\"trusted declaration outside compiler-owned library\");\n    }\n    return 0;",
      "symbols": [
        {
          "name": "trusted",
          "line": 18
        },
        {
          "name": "abiName",
          "line": 25
        },
        {
          "name": "foreignIndex",
          "line": 37
        },
        {
          "name": "foreignDeclaration",
          "line": 41
        },
        {
          "name": "resourceType",
          "line": 84
        },
        {
          "name": "owns",
          "line": 100
        },
        {
          "name": "backingType",
          "line": 110
        },
        {
          "name": "intrinsicDeclaration",
          "line": 121
        },
        {
          "name": "nativeName",
          "line": 272
        },
        {
          "name": "nativeSlot",
          "line": 278
        },
        {
          "name": "releasePrefix",
          "line": 289
        },
        {
          "name": "resourceDefinitions",
          "line": 314
        },
        {
          "name": "isBorrow",
          "line": 415
        },
        {
          "name": "managedType",
          "line": 426
        }
      ],
      "lines": 431,
      "sha256": "c426563e1aeed521468f83fa66b1340c828a91ad1904add83621989e02fcb8e7"
    },
    "compiler/selfhost/effects.clyth": {
      "path": "compiler/selfhost/effects.clyth",
      "title": "effects",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Summary for a nonescaping worker callback. The complete call graph is\n// available after all bodies have been typed, including forward/recursive calls.\nint32 callbackType = 9;\nvector<int32> usesSharedState = new vector<int32>();\nvector<int32> callHead = new vector<int32>();\nvector<int32> callNext = new vector<int32>();\nvector<int32> callTarget = new vector<int32>();\nvector<int32> workerFunctions = new vector<int32>();\nvector<int32> workerLocations = new vector<int32>();\nvector<int32> verifiedWorkers = new vector<int32>();\n// A body is certified only after every exceptional edge, including out-of-line\n// placement failures, has been emitted. Unknown and recursive calls can fail.\nvector<int32> noFailureExit=new vector<int32>();\nbool emittedFailure=false;\n// A failure originating in this body seeds the backwards reachability\n// calculation. A direct local callee's exceptional return adds only an edge.\n// LLVM receives the closed result once every specialized body is available.\nvector<int32> failureSource=new vector<int32>();\nvector<int32> failureUsers=new vector<int32>();\nvector<int32> failureNext=new vector<int32>();",
      "symbols": [
        {
          "name": "exposeLoopWindow",
          "line": 30
        },
        {
          "name": "declareEffects",
          "line": 37
        },
        {
          "name": "requireCalleeResult",
          "line": 48
        },
        {
          "name": "propagatedPointer",
          "line": 58
        },
        {
          "name": "finishResultEffects",
          "line": 62
        },
        {
          "name": "recordCall",
          "line": 83
        },
        {
          "name": "recordLifecycle",
          "line": 101
        },
        {
          "name": "checkedCallback",
          "line": 121
        },
        {
          "name": "callbackScalar",
          "line": 122
        },
        {
          "name": "callbackSignature",
          "line": 127
        },
        {
          "name": "callbackResult",
          "line": 138
        },
        {
          "name": "callbackArg",
          "line": 139
        },
        {
          "name": "callbackReference",
          "line": 144
        },
        {
          "name": "invokeCallback",
          "line": 172
        },
        {
          "name": "verifyWorkers",
          "line": 193
        },
        {
          "name": "observerBody",
          "line": 220
        },
        {
          "name": "emitTextArgumentPolicies",
          "line": 246
        }
      ],
      "lines": 272,
      "sha256": "cc0e8a8201c0351fe45651d5caf1604e5366839ec4bca6ffbd45daba9946a388"
    },
    "compiler/selfhost/frame_fields.clyth": {
      "path": "compiler/selfhost/frame_fields.clyth",
      "title": "frame fields",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// The public record layout remains uniform. An activation may supply the\n// storage for its default children after every use of this construction has\n// been checked. Calls receiving views still see the ordinary record prefix.\n// Constructor adoption, escaping parents, returned values and replacement\n// of an owned field keep their independently addressable descriptors.\nvector<int32> frameMember=new vector<int32>();\nvector<int32> frameChildren=new vector<int32>();\nvector<int32> frameCandidate=new vector<int32>();\nvector<int32> frameRetired=new vector<int32>();\n\nbool frameLeaf(int32 kind) {\n    if (!owns(kind)) { return false; }\n    if (directory(kind)) { return true; } if (denseVector(kind)) { return true; }\n    if (!ordinary(kind)) { return false; }\n    int32 f=fieldStart(kind); int32 stop=f+recordFields(kind);\n    if (stop-f>12) { return false; }\n    while (f<stop) { if (managedType(fieldType[f])) { return false; } f=f+1; }\n    return true;\n}\nint32 prepareFrameFields() {",
      "symbols": [
        {
          "name": "frameLeaf",
          "line": 13
        },
        {
          "name": "prepareFrameFields",
          "line": 22
        },
        {
          "name": "emitFrameLayout",
          "line": 44
        },
        {
          "name": "nativeLifecycleName",
          "line": 51
        },
        {
          "name": "siteLifecycleName",
          "line": 55
        },
        {
          "name": "frameConstructor",
          "line": 59
        },
        {
          "name": "frameDestructor",
          "line": 65
        },
        {
          "name": "retireFrame",
          "line": 69
        },
        {
          "name": "usesFrame",
          "line": 72
        },
        {
          "name": "resolveFrameEntries",
          "line": 78
        }
      ],
      "lines": 90,
      "sha256": "9a72707e036d34a0950a31276129a250c9dcd95d8b2b8841d44012a71279b5ff"
    },
    "compiler/selfhost/owned_results.clyth": {
      "path": "compiler/selfhost/owned_results.clyth",
      "title": "owned results",
      "status": "production",
      "role": "Ownership, placement and cleanup",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A producer that returns an already detached native descriptor on every\n// successful exit can hand that owner directly to its local caller. Its\n// public ABI continues to support a caller-provided result destination.\nvector<int32> detachedResults=new vector<int32>();\nint32 lastDetachedSite=0;\nint32 activeRecordField=0;\n// A compact aggregate can travel in native result registers. A private,\n// address-significant object outside the string representation identifies a\n// failed result. Empty and literal string values remain ordinary successes.\nint32 recordResultField(int32 fn) {\n    // A routine can forward its output slot to a terminal replacement.\n    if (routineFunction(fn)) { return -1; }\n    if (isRoutineJoin(fn)) { return -1; }\n    int32 t=declType[fn]; if (!ordinary(t)) { return -1; }\n    if (!plainRecordFields(t)) { return -1; } if (smallRecordWidth(t)==0) { return -1; }\n    int32 index=(t-100)/4;\n    // Copy hooks already have a caller-selected initialization destination.\n    if (fn==copyDeep[index]) { return -1; } if (fn==copyShallow[index]) { return -1; }\n    if (detachedResults[fn]!=0) { return -1; }\n    int32 base=fieldStart(t); int32 i=0;",
      "symbols": [
        {
          "name": "recordResultField",
          "line": 12
        },
        {
          "name": "recordResultWrapper",
          "line": 30
        },
        {
          "name": "prepareOwnedResults",
          "line": 42
        },
        {
          "name": "nativeOwnerWrapper",
          "line": 65
        }
      ],
      "lines": 73,
      "sha256": "bfe07c91588a94b38f24d1f6d46885a80162513603bb8bf5668d744877b4de7b"
    },
    "compiler/selfhost/probe.clyth": {
      "path": "compiler/selfhost/probe.clyth",
      "title": "probe",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A successful, observed membership query supplies an SSA address on its hit\n// edge and a hash on its miss edge. Neither fact is stored in the receiver.\nint32 hitUse=0;\nint32 missUse=0;\nint32 probeFunction=0;\nint32 probeProducer=0;\nint32 probeHashFn=0;\nint32 probeLookupFn=0;\nint32 probeSite=0;\nint32 probeKey=0;\nint32 probeHash=0;\nint32 probeRow=0;\nint32 probeChild=0;\nint32 probeInsert=0;\nint32 probeRead=0;\nint32 probeWrite=0;\n\nbool sameQueryOperand(int32 at,int32 receiver,int32 key) {\n    if (at+5>=bodyEnd[activeFunction]) { return false; }\n    if (kinds[at]!=1) { return false; }",
      "symbols": [
        {
          "name": "sameQueryOperand",
          "line": 20
        },
        {
          "name": "preservingValue",
          "line": 33
        },
        {
          "name": "afterPureDeclaration",
          "line": 54
        },
        {
          "name": "probeProjection",
          "line": 84
        },
        {
          "name": "queryUse",
          "line": 128
        },
        {
          "name": "planQuery",
          "line": 143
        },
        {
          "name": "queryInvoke",
          "line": 202
        },
        {
          "name": "reuseProbe",
          "line": 213
        }
      ],
      "lines": 237,
      "sha256": "ea7551841544f3c7fb44237dc369dd0c9f1bf9c3dd2e03e29a0675c8243b5799"
    },
    "compiler/selfhost/traversal.clyth": {
      "path": "compiler/selfhost/traversal.clyth",
      "title": "traversal",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Construction-time cost facts. Neither the loop proof nor its trip bound\n// participates in ownership verification or full-key certification.\nint32 layoutReadLimit=0;\nbool layoutEnumerated=false;\n\nbool localLayoutContract(int32 token) {\n    if (named(token,\"intrinsic_EnumeratesLocalLayout\")) { return true; }\n    if (named(token,\"intrinsic_IndexedLayoutRead\")) { return true; }\n    return named(token,\"intrinsic_AcceptsLocalLayout\");\n}\nbool layoutIndexExpression(int32 first,int32 end,int32 index,int32 derived) {\n    while (first<end) {\n        if (sameName(first,index)) { return true; }\n        if (derived>=0) { if (sameName(first,derived)) { return true; } }\n        first=first+1;\n    }\n    return false;\n}\nbool layoutChangesBound(int32 i,int32 bound) {\n    if (kinds[bound]!=1) { return false; }",
      "symbols": [
        {
          "name": "localLayoutContract",
          "line": 8
        },
        {
          "name": "layoutIndexExpression",
          "line": 13
        },
        {
          "name": "layoutChangesBound",
          "line": 21
        },
        {
          "name": "directLayoutRead",
          "line": 30
        },
        {
          "name": "derivedLayoutIndex",
          "line": 46
        },
        {
          "name": "layoutLoopBody",
          "line": 60
        },
        {
          "name": "traversalBound",
          "line": 83
        }
      ],
      "lines": 116,
      "sha256": "140b04094d3fa92800cdae93b1f675a4ac927150989e5c137555fc591c24b177"
    },
    "compiler/selfhost/copy_layout.clyth": {
      "path": "compiler/selfhost/copy_layout.clyth",
      "title": "copy layout",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A trusted type can offer an equivalent copy optimized for a restricted use set.\n// Reject unknown uses, aliases, whole-owner transfers and callbacks. Every method\n// still has a correct general implementation if an optimization is omitted.\nvector<int32> localLayoutCopy=new vector<int32>();\nint32 copyBinding=0;\nint32 copyExpression=0;\nint32 selectLocalLayout(int32 standard,int32 kind,int32 site) {\n    if (site!=copyExpression) { return standard; }\n    if (copyBinding<0) { return standard; }\n    if (standard<0) { return standard; }\n    if (site+1>=bodyEnd[activeFunction]) { return standard; }\n    if (kinds[site]!=1) { return standard; }\n    if (kinds[site+1]!=59) { return standard; }\n    int32 index=(kind-100)/4;\n    if (index>=localLayoutCopy.size()) { return standard; }\n    int32 alternative=localLayoutCopy[index]; if (alternative<0) { return standard; }\n    if (paramCount[alternative]!=3) { return standard; }\n    if (paramType[paramBase[alternative]+1]!=scalar) { return standard; }\n    if (paramType[paramBase[alternative]+2]!=truth) { return standard; }\n    layoutEnumerated=false; int32 token=site+2;",
      "symbols": [
        {
          "name": "selectLocalLayout",
          "line": 9
        }
      ],
      "lines": 40,
      "sha256": "f218ab21cdc1a100194352141c5bff5117c67e411dd7d6024d0823ee7d93a4ad"
    },
    "compiler/selfhost/cluster_copy.clyth": {
      "path": "compiler/selfhost/cluster_copy.clyth",
      "title": "cluster copy",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// This query describes a verified, independently copied field. The address\n// orders acquisitions. It never authorizes dereferencing an untrusted address.\nint32 copyLocalityField(int32 t) {\n    if (!ordinary(t)) { return -1; }\n    if (rowInlineWidth(t,false)==0) { return -1; }\n    int32 i=fieldStart(t); int32 stop=i+recordFields(t);\n    while (i<stop) { if (fieldType[i]==textType) { return i; } i=i+1; }\n    return -1;\n}\nint32 emitCopyLocality() {\n    int32 kind=parseType(); need(41); int32 value=fresh(); result(value);\n    emitText(\"icmp eq i1 true,\");\n    if (copyLocalityField(kind)<0) { emitText(\"false\\n\"); } else { emitText(\"true\\n\"); }\n    currentType=truth; return value;\n}",
      "symbols": [
        {
          "name": "copyLocalityField",
          "line": 5
        },
        {
          "name": "emitCopyLocality",
          "line": 12
        }
      ],
      "lines": 17,
      "sha256": "f87e399d155db9e2201d8ff099149606188d1671b786530597709abb1f15e5fa"
    },
    "compiler/selfhost/directory_shapes.clyth": {
      "path": "compiler/selfhost/directory_shapes.clyth",
      "title": "directory shapes",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Backing extent of a projected field in a privately built record directory.\n// The query walks independent copies back to their published values. Facts\n// apply to every element, including values appended on a later loop trip.\n// A mutable alias, unknown producer, or non-preserving Copyable contract\n// makes the extent unknown. No descriptor or length summary is kept at run time.\nvector<int32> shapeParent=new vector<int32>();\nvector<int32> shapeClose=new vector<int32>();\nint32 shapeFunction=0;\nint32 shapeScope(int32 token) { return shapeParent[token-bodyBegin[activeFunction]]; }\nint32 shapeScopeEnd(int32 open) { return shapeClose[open-bodyBegin[activeFunction]]; }\nint32 indexShapeScopes() {\n    if (shapeFunction==activeFunction+1) { return 0; } shapeFunction=activeFunction+1;\n    int32 start=bodyBegin[activeFunction]; int32 p=start; int32 parent=0;\n    while (p<bodyEnd[activeFunction]) {\n        planPut(shapeParent,p-start,parent); planPut(shapeClose,p-start,0);\n        if (kinds[p]==123) { parent=p; }\n        else { if (kinds[p]==125) { shapeClose[parent-start]=p; parent=shapeParent[parent-start]; } }\n        p=p+1;\n    }\n    return 0;",
      "symbols": [
        {
          "name": "shapeScope",
          "line": 11
        },
        {
          "name": "shapeScopeEnd",
          "line": 12
        },
        {
          "name": "indexShapeScopes",
          "line": 13
        },
        {
          "name": "statementHead",
          "line": 24
        },
        {
          "name": "valueCopyUse",
          "line": 27
        },
        {
          "name": "literalExtent",
          "line": 32
        },
        {
          "name": "publicationExtent",
          "line": 46
        },
        {
          "name": "pushedExtent",
          "line": 80
        },
        {
          "name": "readOnlyElement",
          "line": 89
        },
        {
          "name": "privateDirectoryExtent",
          "line": 106
        },
        {
          "name": "directoryCoversText",
          "line": 140
        }
      ],
      "lines": 155,
      "sha256": "f5930822c02c5b5bef2970b931813ec9d9e0ba84b6af79b5c89cff0eacc06d09"
    },
    "compiler/selfhost/directory.clyth": {
      "path": "compiler/selfhost/directory.clyth",
      "title": "directory",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Directory facts live only during compilation. Admission requires the mutated\n// owner to be in the same lexical control-flow scope as the commit.\nvector<int32> directoryElements = new vector<int32>();\nvector<int32> parentSite = new vector<int32>();\nvector<int32> childSite = new vector<int32>();\nint32 memberships = 0;\nvector<int32> fixedDirectories = new vector<int32>();\nbool fixedDirectory(int32 t) {\n    if (!directory(t)) { return false; }\n    return fixedDirectories[(t-102)/4]!=0;\n}\nint32 internDirectory(int32 t,bool fixed) {\n    int32 shape=0; if (fixed) { shape=1; }\n    int32 referent = backingType(t);\n    if (!denseVector(referent)) {\n        if (referent < 100) { return error(\"unsupported element type\"); }\n        if (directory(referent)) { return error(\"nested directories need escaping element storage\"); }\n    }\n    int32 i = 0;\n    while (i < directoryElements.size()) {",
      "symbols": [
        {
          "name": "fixedDirectory",
          "line": 10
        },
        {
          "name": "internDirectory",
          "line": 14
        },
        {
          "name": "directory",
          "line": 32
        },
        {
          "name": "element",
          "line": 39
        },
        {
          "name": "localDirectory",
          "line": 43
        },
        {
          "name": "memberCount",
          "line": 54
        },
        {
          "name": "memberIndex",
          "line": 66
        },
        {
          "name": "requireMembersLive",
          "line": 82
        },
        {
          "name": "addMember",
          "line": 94
        },
        {
          "name": "readMember",
          "line": 112
        },
        {
          "name": "removeElement",
          "line": 187
        },
        {
          "name": "pushElement",
          "line": 196
        },
        {
          "name": "destroyMembers",
          "line": 246
        },
        {
          "name": "directoryExpr",
          "line": 255
        },
        {
          "name": "directoryDefinitions",
          "line": 317
        },
        {
          "name": "directoryDestructors",
          "line": 336
        },
        {
          "name": "freeDescriptor",
          "line": 352
        },
        {
          "name": "imprecise",
          "line": 359
        },
        {
          "name": "openDirectory",
          "line": 367
        },
        {
          "name": "directoryCopyHelper",
          "line": 378
        },
        {
          "name": "copyDirectory",
          "line": 400
        },
        {
          "name": "copyElementDrop",
          "line": 440
        },
        {
          "name": "emitDirectoryCopies",
          "line": 444
        },
        {
          "name": "verifyDirectoryResults",
          "line": 495
        }
      ],
      "lines": 507,
      "sha256": "677a0d4343b68f03a01d41aca3ffc34dae05ba0437cc1de1af02f9edc4383513"
    },
    "compiler/selfhost/native_spans.clyth": {
      "path": "compiler/selfhost/native_spans.clyth",
      "title": "native spans",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Operations on untyped storage inside a compiler-owned intrinsic. The type\n// of each slot is fixed by the container layout. Public Clyth cannot obtain\n// a raw span or use these entries. Lifetimes stay with the enclosing owner.\nint32 spanOp(int32 n) {\n    if (named(n,\"intrinsic_PreservesOrdinaryLayout\")) { return 35; }\n    if (named(n,\"intrinsic_AlternateFor\")) { return 45; }\n    if (localLayoutContract(n)) { return 35; }\n    if (named(n,\"intrinsic_RotateRight64\")) { return 44; }\n    if (named(n,\"intrinsic_HasCopyLocality\")) { return 42; }\n    if (named(n,\"intrinsic_InlineBody\")) { return 35; } if (named(n,\"intrinsic_OutlineBody\")) { return 35; }\n    if (named(n,\"intrinsic_PrefetchRead\")) { return 38; }\n    if (named(n,\"intrinsic_ShiftRight64\")) { return 36; } if (named(n,\"intrinsic_MatchPattern16\")) { return 37; }\n    if (named(n,\"intrinsic_MatchBytes16\")) { return 34; }\n    if (named(n,\"intrinsic_ZeroSpan32\")) { return 39; }\n    if (named(n,\"intrinsic_MatchAlignedPattern16\")) { return 40; }\n    if (named(n,\"intrinsic_MemberAddress\")) { return 41; }\n    if (named(n,\"intrinsic_SpanWidth\")) { return 1; }\n    if (named(n,\"intrinsic_SpanAllocate\")) { return 2; }\n    if (named(n,\"intrinsic_SpanFree\")) { return 3; }\n    if (named(n,\"intrinsic_SpanEntropy\")) { return 47; }",
      "symbols": [
        {
          "name": "spanOp",
          "line": 6
        },
        {
          "name": "observesSpan",
          "line": 58
        },
        {
          "name": "spanWord",
          "line": 66
        },
        {
          "name": "spanPointer",
          "line": 69
        },
        {
          "name": "spanType",
          "line": 72
        },
        {
          "name": "emitSpanOp",
          "line": 73
        },
        {
          "name": "tagPointer",
          "line": 307
        }
      ],
      "lines": 309,
      "sha256": "a331cd2adfb893b58f825dadde1f1ece91092aa5dcf0970e77b3554b72555769"
    },
    "compiler/selfhost/native_nodes.clyth": {
      "path": "compiler/selfhost/native_nodes.clyth",
      "title": "native nodes",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Generic compiler-owned intrinsic records use normal record methods, layout,\n// and destruction. Raw node storage is available only within their bodies.\nbool nativeRecordDeclaration(int32 token) {\n    if (!named(token,\"intrinsic_struct\")) { return false; }\n    if (specialTag(token+1)!=0) { return true; }\n    // A private managed field distinguishes a method-bearing native record\n    // from the raw ABI-pair form, whose first declaration is a pointer.\n    if (kinds[token+2]==123) { return named(token+3,\"private\"); }\n    return false;\n}\nint32 nodeLinkSlot(int32 address,int32 field) {\n    int32 ptr=fresh(); result(ptr); emitText(\"inttoptr i64 \"); reg(address); emitText(\" to ptr\\n\");\n    if (field==0) { return ptr; }\n    int32 slot=fresh(); result(slot); emitText(\"getelementptr i64, ptr \"); reg(ptr);\n    emitText(\", i32 \"); emitNumber(field); emitText(\"\\n\"); return slot;\n}\nint32 checkTrustedStorage(int32 name) {\n    int32 owner=methodOwner[activeFunction];\n    if (owner==0) { return error(\"compiler-reserved native storage operation\"); }\n    if (starts[name]>=trustedLength()) { return error(\"compiler-reserved native storage operation\"); }",
      "symbols": [
        {
          "name": "nativeRecordDeclaration",
          "line": 5
        },
        {
          "name": "nodeLinkSlot",
          "line": 13
        },
        {
          "name": "checkTrustedStorage",
          "line": 19
        },
        {
          "name": "requireTrustedStorage",
          "line": 27
        },
        {
          "name": "intrinsicStorageCall",
          "line": 31
        },
        {
          "name": "requireNodeValue",
          "line": 122
        },
        {
          "name": "storeStorage",
          "line": 128
        },
        {
          "name": "storeNodeValue",
          "line": 131
        },
        {
          "name": "checkNodeOwner",
          "line": 133
        },
        {
          "name": "packOwnedNode",
          "line": 141
        },
        {
          "name": "ownedNodeValue",
          "line": 159
        },
        {
          "name": "clearOwnedSlots",
          "line": 180
        }
      ],
      "lines": 195,
      "sha256": "add263b0665fa925fad5dd7ab05a1c071d4578baeeff1a7d65d71367e1ec41ab"
    },
    "compiler/selfhost/managed_arrays.clyth": {
      "path": "compiler/selfhost/managed_arrays.clyth",
      "title": "managed arrays",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A directory literal owns its initialized prefix during evaluation of the\n// remaining expressions. Successful append transfers one stable descriptor.\nint32 directoryLiteral(int32 site,int32 kind) {\n    newStorage(site,kind); bindLocal(site,kind); localStorage[liveLocals-1]=site;\n    int32 e=element(kind);\n    if (!accept(93)) {\n        bool more=true;\n        while (more) {\n            int32 item=ownedInit(e);\n            if (owns(e)) { stableAddress(item); }\n            checkCaptures(item,e,false);\n            if (owns(e)) { bindLocal(item,e); localStorage[liveLocals-1]=item; }\n            int32 commit=fresh(); result(commit); emitText(\"call i1 @dir.append(ptr \"); managedAddress(site); emitText(\", ptr \"); managedAddress(item); emitText(\")\\n\");\n            kiteRequire(commit,\"\");\n            if (owns(e)) { liveLocals=liveLocals-1; }\n            addMember(site,item,e);\n            if (accept(93)) { more=false; } else { need(44); }\n        }\n    }\n    liveLocals=liveLocals-1;",
      "symbols": [
        {
          "name": "directoryLiteral",
          "line": 5
        },
        {
          "name": "defaultManagedArray",
          "line": 27
        },
        {
          "name": "ensureMemberCount",
          "line": 35
        },
        {
          "name": "emitManagedArrays",
          "line": 54
        }
      ],
      "lines": 81,
      "sha256": "1f95575133f36f4a0f895009561e94440428e48327cb1242da374644017d0920"
    },
    "compiler/selfhost/lexical_text.clyth": {
      "path": "compiler/selfhost/lexical_text.clyth",
      "title": "lexical text",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Provenance (stc): 22-byte short-copy cutoff follows LP64 cstr. Native lexical placement, direct range construction and cleanup are independent Kite work.\n// See ExternalLicenses.json for revisions, original notices and license texts.\n// Clyth Kite lexical placement and native counted-string lowering.\n// The 22-byte inline cutoff follows STC cstr on LP64 (Tyge Løvset, MIT).\n// The counted ABI, failure edges and cleanup projection are original Clyth work.\n// See ExternalLicenses.json and THIRD_PARTY_PROVENANCE.md.\n// Original Kite placement for a bare string copy into a lexical binding.\n// The public ABI requires a four-byte count before the bytes. The scratch\n// uses that header so existing native observers can borrow the same value.\n// Ownership-consuming native placement and directory exchange publish the\n// physical value directly. Keep transferable backing throughout those bodies,\n// including any allocation failure before their container commit.\nint32 localTextScanBegin=0;\nbool localTextOwnedOnly=false;\nbool localTextBuffer(int32 n) {\n    int32 begin=bodyBegin[activeFunction];\n    if (begin!=localTextScanBegin) {\n        localTextScanBegin=begin; localTextOwnedOnly=false; int32 i=begin;\n        while (i<bodyEnd[activeFunction]) {\n            if (named(i,\"intrinsic_SpanPlace\")) { localTextOwnedOnly=true; }",
      "symbols": [
        {
          "name": "localTextBuffer",
          "line": 17
        },
        {
          "name": "copyTextBinding",
          "line": 44
        },
        {
          "name": "localTextWrite",
          "line": 64
        },
        {
          "name": "emitLexicalTextStorage",
          "line": 71
        }
      ],
      "lines": 156,
      "sha256": "92b12bc09cfe85cfbb67c404256233bf2dc0b59df85dd3bceb33fceaed1bd0c4"
    },
    "compiler/selfhost/text_values.clyth": {
      "path": "compiler/selfhost/text_values.clyth",
      "title": "text values",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Expression results own constructed strings. Each live result and assigned\n// string local has one cleanup slot. Static literal payloads need no release.\nvector<int32> textSlotKey=new vector<int32>();\nint32 textSlots=0;\n// Every expression lease ends with its statement, including loop tests and\n// short-circuit expressions. Named bindings have their own lexical cleanup.\nint32 textStatementBegin=0;\nint32 findTextSlot(int32 key) {\n    int32 i=textSlots;\n    while (i>0) { i=i-1; if (textSlotKey[i]==key) { return i; } }\n    return -1;\n}\nint32 makeTextSlot(int32 key) {\n    int32 at=findTextSlot(key);\n    if (at<0) { at=textSlots; planPut(textSlotKey,at,key); textSlots=textSlots+1; }\n    return at;\n}\nint32 textAddress(int32 index) {\n    int32 p=fresh(); result(p); emitText(\"getelementptr ptr,ptr %text.frame,i32 \"); emitNumber(index); emitText(\"\\n\"); return p;\n}",
      "symbols": [
        {
          "name": "findTextSlot",
          "line": 10
        },
        {
          "name": "makeTextSlot",
          "line": 15
        },
        {
          "name": "textAddress",
          "line": 20
        },
        {
          "name": "clearTextSlot",
          "line": 23
        },
        {
          "name": "drainTextTemps",
          "line": 27
        },
        {
          "name": "takeText",
          "line": 32
        },
        {
          "name": "ownText",
          "line": 37
        },
        {
          "name": "cloneText",
          "line": 45
        },
        {
          "name": "resetAppendCapacity",
          "line": 52
        },
        {
          "name": "directAppend",
          "line": 56
        },
        {
          "name": "appendTextLocal",
          "line": 67
        },
        {
          "name": "saveTextLocal",
          "line": 75
        },
        {
          "name": "emitTextUnwind",
          "line": 80
        },
        {
          "name": "emitTextFrame",
          "line": 83
        },
        {
          "name": "textUnwindDefinition",
          "line": 88
        },
        {
          "name": "textIndex64",
          "line": 92
        },
        {
          "name": "simpleComparisonOperand",
          "line": 99
        },
        {
          "name": "textEquality",
          "line": 106
        },
        {
          "name": "privateTextDirectory",
          "line": 115
        },
        {
          "name": "remainingArgsExclude",
          "line": 140
        },
        {
          "name": "guardedTextArgument",
          "line": 150
        },
        {
          "name": "textSnapshotForCall",
          "line": 153
        },
        {
          "name": "loadTextArgument",
          "line": 162
        },
        {
          "name": "readTextInput",
          "line": 168
        },
        {
          "name": "textPeek",
          "line": 174
        },
        {
          "name": "textJoinSlices",
          "line": 181
        },
        {
          "name": "textFromBytes",
          "line": 194
        },
        {
          "name": "textWriteBytes",
          "line": 200
        },
        {
          "name": "lowerTextFindWindow",
          "line": 209
        },
        {
          "name": "textRangeOperation",
          "line": 219
        },
        {
          "name": "provenTextRange",
          "line": 238
        },
        {
          "name": "readTextWord",
          "line": 243
        },
        {
          "name": "textWriteOperand",
          "line": 263
        },
        {
          "name": "emitTextWrite",
          "line": 266
        },
        {
          "name": "rawText",
          "line": 270
        },
        {
          "name": "emitRepeatedAppend",
          "line": 276
        },
        {
          "name": "emitTextAppend",
          "line": 337
        },
        {
          "name": "fixedSliceDefinition",
          "line": 400
        },
        {
          "name": "textValueDefinitions",
          "line": 413
        },
        {
          "name": "stringExtension",
          "line": 692
        },
        {
          "name": "stringInitializer",
          "line": 700
        }
      ],
      "lines": 708,
      "sha256": "3361782ba7844b639d84c83965802fa28e9761868d0fe6fffa87eca74d1a3e72"
    },
    "compiler/selfhost/text_arguments.clyth": {
      "path": "compiler/selfhost/text_arguments.clyth",
      "title": "text arguments",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A counted-byte snapshot used only as a string argument lives through the\n// call, including evaluation of later operands. The ordinary string ABI\n// already makes the callee copy a nonliteral input before retaining it.\n// Only the caller can release the input; a stack snapshot has no release.\nvector<int32> byteFactories=new vector<int32>();\nint32 argumentFactorySite=0;\nint32 argumentBuffers=0;\nvector<int32> argumentBufferDepth=new vector<int32>();\n\nbool byteFactory(int32 fn) {\n    if (declKind[fn]!=1) { return false; } if (declType[fn]!=textType) { return false; }\n    if (methodOwner[fn]!=0) { return false; } if (modulePrototype(fn)) { return false; }\n    if (starts[declName[fn]]>=trustedLength()) { return false; }\n    if (paramCount[fn]!=1) { return false; }\n    if (paramType[paramBase[fn]]!=byteVector+1) { return false; }\n    int32 p=bodyBegin[fn]+1;\n    if (!named(p,\"return\")) { return false; } if (!named(p+1,\"intrinsic_TextFromBytes\")) { return false; }\n    if (kinds[p+2]!=40) { return false; } if (!sameName(p+3,paramName[paramBase[fn]])) { return false; }\n    if (kinds[p+4]!=41) { return false; } return methodEnd(p+5,bodyEnd[fn]-1);\n}",
      "symbols": [
        {
          "name": "byteFactory",
          "line": 12
        },
        {
          "name": "prepareByteFactories",
          "line": 23
        },
        {
          "name": "directByteArgument",
          "line": 28
        },
        {
          "name": "byteArgumentSlot",
          "line": 42
        },
        {
          "name": "emitByteArgument",
          "line": 49
        },
        {
          "name": "argumentBufferFrame",
          "line": 55
        },
        {
          "name": "argumentBufferDefinition",
          "line": 60
        }
      ],
      "lines": 73,
      "sha256": "ff52c00b913c1057291c96a30d38e58dfd2ba3c42089cd6a51783b1fb2c19268"
    },
    "compiler/selfhost/ordinary_layout.clyth": {
      "path": "compiler/selfhost/ordinary_layout.clyth",
      "title": "ordinary layout",
      "status": "production",
      "role": "Collection and string operations",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// A token-level dispatch fact is specific to the owning local and emitted body.\n// It specializes a trusted operation only if all receiver uses preserve ordinary\n// representation. Unknown calls, alias creation and whole-owner moves fail closed.\nvector<int32> localLayoutCalls=new vector<int32>();\nvector<int32> layoutCallEpoch=new vector<int32>();\nint32 ordinaryAlternate(int32 kind,int32 method) {\n    int32 i=0;\n    while (i<methodOwner.size()) {\n        if (methodOwner[i]==kind) { if (privateMethod[i]!=0) { if (starts[declName[i]]<trustedLength()) {\n            int32 p=bodyBegin[i]+1;\n            if (named(p,\"intrinsic_AlternateFor\")) { if (sameName(p+2,declName[method])) {\n                if (declType[i]!=declType[method]) { return -1; }\n                if (paramCount[i]!=paramCount[method]) { return -1; }\n                int32 j=0; while(j<paramCount[i]) {\n                    if (paramType[paramBase[i]+j]!=paramType[paramBase[method]+j]) { return -1; } j=j+1;\n                }\n                return i;\n            } }\n        } } } i=i+1;\n    } return -1;",
      "symbols": [
        {
          "name": "ordinaryAlternate",
          "line": 8
        },
        {
          "name": "proveOrdinaryLayout",
          "line": 24
        },
        {
          "name": "knownLayoutMethod",
          "line": 60
        }
      ],
      "lines": 71,
      "sha256": "2e5a0c73b5a600f70580d35fd7e2972e438474e3121a79b16f9ea2610e0d1568"
    },
    "compiler/selfhost/llvm.clyth": {
      "path": "compiler/selfhost/llvm.clyth",
      "title": "llvm",
      "status": "production",
      "role": "LLVM and the native ABI",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT AND Apache-2.0\n// SPDX-FileCopyrightText: Ash Vardanian and StringZilla contributors. See the original CITATION.cff, DOI 10.5281/zenodo.21472333.\n// Provenance (stringzilla): Optional midpoint screening for a counted needle with matching ends and a distinct middle; adaptation of the multibyte filter in find/haswell.h\n// See ExternalLicenses.json for revisions, original notices and license texts.\nbool pointerResult(int32 t) {\n    if (owns(t)) { return true; }\n    if (t == textType) { return true; }\n    return isBorrow(t);\n}\n\nint32 llvmType(int32 t) {\n    if (t == voidType) { return emitText(\"void\"); }\n    if (integerBits(t) > 0) { emitText(\"i\"); return emitNumber(integerBits(t)); }\n    if (owns(t)) { return emitText(\"ptr\"); }\n    if (t<0) { return emitText(\"{ptr,i1}\"); }\n    if (t==callbackType) { return emitText(\"ptr\"); }\n    if (t == wide) {\n        return emitText(\"i64\");\n    }\n    if (t == scalar) {\n        return emitText(\"i32\");",
      "symbols": [
        {
          "name": "pointerResult",
          "line": 6
        },
        {
          "name": "llvmType",
          "line": 12
        },
        {
          "name": "spelling",
          "line": 38
        },
        {
          "name": "fresh",
          "line": 50
        },
        {
          "name": "reg",
          "line": 55
        },
        {
          "name": "slot",
          "line": 60
        },
        {
          "name": "globalSlot",
          "line": 65
        },
        {
          "name": "result",
          "line": 75
        },
        {
          "name": "rawResult",
          "line": 80
        },
        {
          "name": "label",
          "line": 87
        },
        {
          "name": "branch",
          "line": 95
        },
        {
          "name": "conditional",
          "line": 104
        },
        {
          "name": "address",
          "line": 118
        },
        {
          "name": "escapeByte",
          "line": 125
        },
        {
          "name": "hexDigit",
          "line": 147
        },
        {
          "name": "stringEscapeWidth",
          "line": 155
        },
        {
          "name": "literalByteCount",
          "line": 164
        },
        {
          "name": "emitLiteralBytes",
          "line": 177
        },
        {
          "name": "literal",
          "line": 197
        },
        {
          "name": "declareSlot",
          "line": 214
        },
        {
          "name": "scalarOutcome",
          "line": 228
        },
        {
          "name": "outcomeType",
          "line": 232
        },
        {
          "name": "functionBody",
          "line": 235
        },
        {
          "name": "statusParameters",
          "line": 400
        },
        {
          "name": "emitEqualWords",
          "line": 411
        },
        {
          "name": "countedByteEquality",
          "line": 433
        },
        {
          "name": "emitTinySearch",
          "line": 455
        },
        {
          "name": "emitSearchWindow",
          "line": 478
        },
        {
          "name": "stringOperations",
          "line": 503
        },
        {
          "name": "module",
          "line": 558
        }
      ],
      "lines": 690,
      "sha256": "dbc5a784d5e21078ca1ea90b8d2e8451c6df0091fb4789e0486bbd21ff6d5e5c"
    },
    "compiler/selfhost/native_adapters.clyth": {
      "path": "compiler/selfhost/native_adapters.clyth",
      "title": "native adapters",
      "status": "production",
      "role": "LLVM and the native ABI",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// Checked host calls from compiler-owned intrinsic records. The scalar native\n// handle never appears in a public signature. Callbacks admit only verified\n// static functions and a scalar argument. File buffers never escape the call.\nint32 nativeAdapter(int32 name) {\n    if (named(name,\"intrinsic_ThreadStart\")) { return 1; }\n    if (named(name,\"intrinsic_ThreadJoin\")) { return 2; }\n    if (named(name,\"intrinsic_ThreadDone\")) { return 3; }\n    if (named(name,\"intrinsic_ThreadRelease\")) { return 4; }\n    if (named(name,\"intrinsic_FileOpen\")) { return 5; }\n    if (named(name,\"intrinsic_FileRead\")) { return 6; }\n    if (named(name,\"intrinsic_FileWrite\")) { return 7; }\n    if (named(name,\"intrinsic_FileFlush\")) { return 8; }\n    if (named(name,\"intrinsic_FileClose\")) { return 9; }\n    if (named(name,\"intrinsic_FileDispose\")) { return 10; }\n    return 0;\n}\nint32 emitNativeAdapter(int32 op) {\n    if (op==1) {\n        int32 callback=callbackReference(need(1),callbackType); need(44); int32 arg=expression(1); require(currentType,scalar); need(41);\n        int32 value=fresh(); result(value); emitText(\"call i64 @clyth_thread_start(ptr \"); reg(callback);",
      "symbols": [
        {
          "name": "nativeAdapter",
          "line": 6
        },
        {
          "name": "emitNativeAdapter",
          "line": 19
        },
        {
          "name": "fileBufferCall",
          "line": 48
        },
        {
          "name": "adapterDeclarations",
          "line": 58
        }
      ],
      "lines": 65,
      "sha256": "cf80f467acc1484e8bea8c73b6207bd42b5b5047f7988f8bc4ba2c1fcce35aac"
    },
    "compiler/selfhost/net_adapters.clyth": {
      "path": "compiler/selfhost/net_adapters.clyth",
      "title": "net adapters",
      "status": "production",
      "role": "LLVM and the native ABI",
      "excerpt": "// SPDX-FileCopyrightText: 2022 Muhammad H. Ali (mali5820k)\n// SPDX-License-Identifier: MIT\n// The trusted C ABI borrows each buffer only for the duration of one\n// syscall. Linux retains integer readiness tokens, never a Clyth address.\n// These operations return either a result or negative errno.\nint32 netOperation(int32 name) {\n    if (named(name,\"intrinsic_NetListen\")) { return 1; }\n    if (named(name,\"intrinsic_NetConnect\")) { return 2; }\n    if (named(name,\"intrinsic_NetPort\")) { return 3; }\n    if (named(name,\"intrinsic_NetAccept\")) { return 4; }\n    if (named(name,\"intrinsic_NetClose\")) { return 5; }\n    if (named(name,\"intrinsic_NetRead\")) { return 6; }\n    if (named(name,\"intrinsic_NetWrite\")) { return 7; }\n    if (named(name,\"intrinsic_NetWritev\")) { return 8; }\n    if (named(name,\"intrinsic_NetWriteOwned\")) { return 12; }\n    if (named(name,\"intrinsic_NetPollOpen\")) { return 9; }\n    if (named(name,\"intrinsic_NetPollChange\")) { return 10; }\n    if (named(name,\"intrinsic_NetPollWait\")) { return 11; }\n    if (named(name,\"intrinsic_NetWatchTermination\")) { return 13; }\n    if (named(name,\"intrinsic_NetTerminationRequested\")) { return 14; }\n    if (named(name,\"intrinsic_NetArgByte\")) { return 15; }\n    if (named(name,\"intrinsic_NetListenIPv4\")) { return 16; }",
      "symbols": [
        {
          "name": "netOperation",
          "line": 6
        },
        {
          "name": "netSymbol",
          "line": 26
        },
        {
          "name": "netSignature",
          "line": 45
        },
        {
          "name": "netKind",
          "line": 60
        },
        {
          "name": "netDeclarations",
          "line": 67
        },
        {
          "name": "emitNetCall",
          "line": 78
        }
      ],
      "lines": 93,
      "sha256": "d8248addb2133d5934a2d3409eb243c0a705367986cfbb2223c6a45d4896842d"
    }
  },
  "reviewed": "V1.0.0",
  "notice": "Paths and declaration lines refer to the production self-hosted source manifest."
};
