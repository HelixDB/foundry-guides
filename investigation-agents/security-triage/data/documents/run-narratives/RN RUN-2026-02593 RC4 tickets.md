# RUN-2026-02593: RC4 tickets in volume

Alert ALR-2026-109943, dc-rtm-01. Farah Haddad, 2026-06-12.

Not a roast. The WMS vendor's old connector asks for RC4 service tickets and has done since the Rotterdam upgrade. Agent said inconclusive, which I'm fine with: from what it can read you can't tell. Volume dropped when the connector's nightly job finished. Confirmed as inconclusive and asked Hana Novak to chase the vendor about AES, which they say is on the roadmap.
