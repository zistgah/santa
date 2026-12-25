<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Misty DOI and OpenTimestamps

This note records the review of [`misty-doi` on PyPI](https://pypi.org/project/misty-doi/) requested for this project's timestamp workflow. Details below reflect the PyPI project page and its [upstream repository](https://github.com/project-ilm/misty-doi), checked 2026-12-16.

## What Misty DOI provides

PyPI lists version **1.2.0**, released 2026-10-05, for Python 3.9 and newer. Misty turns canonical metadata into a reproducible research or software publication package. The documented outputs include a Zenodo deposit description, DataCite metadata, `codemeta.json`, `CITATION.cff`, SHA-256 checksums, a manifest, and a human-readable README. It can also publish to Zenodo and mint a DOI.

The project separates canonical metadata from service-specific formats: authors supply `misty.json`, and Misty derives the publication formats. Its core install lists `requests`; the `[all]` extra adds YAML, JSON Schema, and OpenTimestamps support. The upstream README documents commands such as:

```sh
misty validate -m misty.json
misty package -m misty.json -f artifact.zip -o doi-package/
misty publish -m misty.json -f artifact.zip --dry-run
misty ots stamp doi-package/artifact.zip
```

The package page identifies the project license as **GPL-3.0-or-later**. That is Misty's license; this repository remains **GPL-3.0-only**.

## How it informs this repository

Misty's `misty ots stamp` command is aimed at timestamping an artifact in a publication package. It is a useful option when preparing a DOI-ready release of this tool. The present intention-provenance workflow has a different target: the exact bytes of `INTENTIONS.md`. Its stamp must bind to that file's SHA-256 and preserve the matching `.ots` sidecar; wrapping it in a package would timestamp the package bytes instead of directly timestamping the intention file.

Misty documents the package-stamping command. For the intention-file procedure, use the OpenTimestamps client against a hash-named copy under the repository's ignored `tmp/`, then verify the sidecar against the exact `INTENTIONS.md` bytes. Keep the hash and proof path in the same local commit. Calendar submission is an initial receipt, not yet a Bitcoin-confirmed timestamp: the OpenTimestamps client explains that a new proof can remain pending and later be upgraded when a calendar has the blockchain inclusion path. Report pending, verified, and complete states accurately.

An OpenTimestamps proof supports a claim about when a digest existed, subject to its attestation status. It does not establish who authored the file, whether an intention is true, or whether a person held a particular mental state.

### Completion-session evidence

On 2026-12-16, `misty ots stamp` against the final intention snapshot timed out after four calendars returned no attestations. The OpenTimestamps client subsequently produced a digest-matched sidecar with four pending attestations. `ots info` reports the expected SHA-256; live `ots verify` reports that each calendar's confirmation is pending in Bitcoin. Record this as a pending submission, not as a Bitcoin-confirmed timestamp. The exact digest and status are captured in [PROOFS.md](PROOFS.md).

## Sources

- [Misty DOI on PyPI](https://pypi.org/project/misty-doi/)
- [Misty DOI upstream README](https://github.com/project-ilm/misty-doi)
- [OpenTimestamps client documentation](https://github.com/opentimestamps/opentimestamps-client/blob/master/README.md)
