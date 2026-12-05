# RUN-2026-03652, portal-prd-03 after the rebuild

Farah Haddad, 2026-09-17.

Asked for release_manifest_diff on this one by hand, as a check on the rebuild as much as the alert. 5m 50s, holds a read lock on the deploy folder while it hashes, and ops noticed. No differences. edr_file_timeline had nothing either.

I wouldn't put the manifest diff first on a busy host for that reason, but it's the one check here that doesn't take the file's word for anything.
