# PM-2026-0112: three days of missing EDR telemetry, Gdansk build fleet

INC-2026-0112, sev-4. Lead: Priya Venkataraman.

## What happened

Sensor 7.17.0 went out to ci-agt-041 to ci-agt-060 on 2026-07-14 in the normal ring. A kernel module mismatch on the newer image meant the sensors reported healthy and sent almost nothing. We noticed on 2026-07-17 because Deepak Rao asked why the DET-0447 noise had stopped, which is a sentence I never expected to hear.

## Why nobody noticed sooner

Health checks look at heartbeat, not at volume. A sensor that heartbeats and sends no process events is green on every dashboard we have.

## Actions

- Volume-per-host alarm on sensor telemetry: Yuki Tanabe, done 2026-08-01
- Ring 0 now includes one of every image: Deepak Rao, done
- Vendor case on the module check: Hana Novak, vendor says fixed in 7.18

## Did it matter

We went back over the gap with build logs and netflow. Nothing we can see. "Nothing we can see" is doing some work in that sentence and I'd rather say so.
