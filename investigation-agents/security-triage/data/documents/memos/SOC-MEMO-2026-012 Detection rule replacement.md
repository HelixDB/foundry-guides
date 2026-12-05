# SOC-MEMO-2026-012: Tomcat child process rule replaced

From: Yuki Tanabe. Date: 2026-05-26.

## Decision

DET-0117 retires on 2026-05-31. DET-0412 replaces it from 2026-06-01, wider in scope (any JVM-hosted web process, not only Tomcat) and tagged T1505.003. DET-0117's tag, T1100, was revoked by ATT&CK. Old alerts keep their old id and tag, so anything comparing the two has to know they're the same thing.

## Exceptions

EXC-0021 and EXC-0018 expire with the old rule. EXC-0047 and EXC-0031 carry them over on the new one, for class internet_facing_app and class ci_runner.
