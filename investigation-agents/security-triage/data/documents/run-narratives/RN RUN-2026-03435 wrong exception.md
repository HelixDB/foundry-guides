# RUN-2026-03435: the wrong exception

Alert ALR-2026-114538. Farah Haddad, 2026-08-26.

Overturned. The agent matched EXC-0031 and closed the alert. EXC-0031 exists because integration tests on build agents shell out from Tomcat. This host is api-prd-02, which is an internet-facing production server. The detection matches. Nothing else does.

Turned out to be the disk check plugin, so no harm. Raised with Emeka Obi: exception_lookup matches on the detection only, it doesn't read the asset's class. He says five more like it in the last few months. I haven't looked.
