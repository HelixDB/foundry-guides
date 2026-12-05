# PM-2026-0171: build agent token exposed by a CI job

INC-2026-0171, sev-3. Lead: Farah Haddad.

## What happened

On 2026-10-05 a contractor's branch added a build step that fetched a script from a paste site and ran it on ci-agt-018. DET-0447 fired. RUN-2026-03820 read the tree, saw the job had no owner it recognised, and escalated, which is the right thing and is not what it does on most of these. The script printed the environment to the job log, including a registry token.

## Was it malicious

We asked. The contractor had copied it from a forum answer to fix a dependency problem. It was not malicious. The token was still exposed for four hours in a log forty people can read.

## What changed

Deepak Rao moved registry tokens to short-lived credentials on the Gdansk fleet the same week. Unknown hosts in CI fetches now fail the build instead of alerting. EXC-0031 was not involved and doesn't need to change.

## Actions

- Short-lived registry tokens: Deepak Rao, done 2026-10-09
- Fetch allowlist enforced in the pipeline: Deepak Rao, done 2026-10-16
- Remind contractors of the build policy: Deepak Rao, done, for what that's worth
