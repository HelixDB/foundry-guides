# T1505.003: Web Shell

MITRE ATT&CK Enterprise, version 1.5 of this technique, modified 2026-05-12. Tactics: persistence. Platforms: Linux;macOS;Network Devices;Windows. https://attack.mitre.org/techniques/T1505/003

Adversaries may backdoor web servers with web shells to establish persistent access to systems. A Web shell is a Web script that is placed on an openly accessible Web server to allow an adversary to access the Web server as a gateway into a network. A Web shell may provide a set of functions to execute or a command-line interface on the system that hosts the Web server.

In addition to a server-side script, a Web shell may have a client interface program that is used to talk to the Web server (e.g. [China Chopper](https://attack.mitre.org/software/S0020) Web shell client).

## Mitigations

### Disable or Remove Feature or Program

Consider disabling functions from web technologies such as PHP’s `evaI()` that may be abused for web shells.

### User Account Management

Enforce the principle of least privilege by limiting privileges of user accounts so only authorized accounts can modify the web directory.

© 2026 The MITRE Corporation. This work is reproduced and distributed with the permission of The MITRE Corporation.
