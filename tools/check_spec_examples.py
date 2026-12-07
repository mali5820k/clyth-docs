#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Muhammad H. Ali
# SPDX-License-Identifier: MIT
"""Compile and run every Clyth listing in the current specification with the selected SDK."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

SPEC = Path(__file__).resolve().parents[1] / "specifications/current/Clyth_V1.0.0_Language_Specification.tex"
LISTING = re.compile(
    r"^% example ([a-z0-9-]+) (run|module|client:[a-z0-9-]+|error:[A-Z0-9]+)\n"
    r"\\begin\{lstlisting\}\n(.*?)^\\end\{lstlisting\}", re.MULTILINE | re.DOTALL
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--compiler", type=Path, required=True)
    parser.add_argument("--out", type=Path, help="Write a JSON qualification record")
    args = parser.parse_args()
    cli = args.compiler.resolve(strict=True)
    spec = SPEC.read_text()
    listings = LISTING.findall(spec)
    if not listings or len(listings) != sum(line == r"\begin{lstlisting}" for line in spec.splitlines()):
        raise ValueError("Every Clyth listing must declare a runnable example or expected rejection")
    results = {}
    with tempfile.TemporaryDirectory() as scratch:
        work = Path(scratch)
        for name, mode, source in listings:
            if name in results:
                raise ValueError(f"Duplicate example {name}")
            file = work / (name + ".clyth")
            file.write_text(source)
            if mode.startswith("error:"):
                code = mode.split(":")[1]
                run = subprocess.run([cli, "check", file], capture_output=True, text=True, cwd=work)
                records = json.loads(run.stdout)["diagnostics"]
                if run.returncode != 1 or [d["code"] for d in records if d["severity"] == 1] != [code]:
                    raise ValueError(f"{name}: expected {code}, got {records}")
            elif mode == "module":
                subprocess.run([cli, "build-module", file, "--name", name, "-o", name + ".cmod"], cwd=work, check=True)
            else:
                flags = []
                if mode.startswith("client:"):
                    provider = mode.split(":")[1]
                    flags = ["--module", f"{provider}={provider}.cmod"]
                subprocess.run([cli, "build", file, "-o", name, *flags], cwd=work, check=True)
                subprocess.run([work/name], cwd=work, check=True, timeout=10)
            results[name] = dict(mode=mode, sourceSha256=hashlib.sha256(source.encode()).hexdigest())
    meta = json.loads(subprocess.check_output([cli, "--metadata"]))
    if args.out:
        args.out.write_text(json.dumps(dict(release=meta["release"], examples=results), indent=2) + "\n")
    print(f"Validated {len(results)} Clyth specification listings using {meta['release']}")


if __name__ == "__main__":
    main()
