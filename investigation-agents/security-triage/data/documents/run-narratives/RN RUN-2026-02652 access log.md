# RUN-2026-02652: the search worth copying

Analyst: Farah Haddad. Alert ALR-2026-110289, portal-prd-03.

Writing this down because the steps don't show why this one went so well. The agent opened with web_access_log_search and the search was tight: the 120 seconds before the spawn and 10 seconds after, POST and PUT only, on the application's own virtual host. That window holds the request that did it and very little else.

When it goes wide on other runs (15 minutes, all methods) it gets the whole scanner background and the result is useless. Same tool, same logs. It's the window.

Handed to Naledi Mokoena as duty lead, who agreed it needed no isolation since the fetch had been refused at the proxy. See PM-2026-0085.
