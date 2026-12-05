# PB-022: Suspicious build agent activity

Owner: Build Platform with Detection and Response. Version 1.5. Applies to DET-0412 and DET-0447 on class ci_runner.

## Background

Build agents start servers, run shell fixtures and fetch things. That's their job, and most of what fires on them is someone's test suite. EXC-0031 covers integration tests on ci_runner hosts, and only there.

## Steps

1. Check the known-benign list. Tool: exception_lookup. A live entry for this detection on class ci_runner closes the alert.
2. If the job has no owner the build system recognises, read the tree. Tool: edr_process_tree. Escalate an unknown branch.
3. A fetch from an unknown host: read the job log. If it prints environment variables or tokens, treat the token as exposed whatever the intent was.

## Who to tell

Deepak Rao's team for anything on the fleet. They can rotate a token faster than we can open a ticket.
