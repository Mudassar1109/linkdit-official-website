# Manual Supabase migrations

The files in this directory are intentionally excluded from the automatic
`supabase/migrations` deployment pipeline.

They require an explicit review of the live CMS values and approval before
being applied:

- `0009_rebrand_typodocs.sql` changes seeded CMS branding text and the blog
  author default.
- `0010_domain_migration.sql` changes the CMS canonical domain and legal
  content drafts, in addition to the download-host allowlist.

The live project still contains the legacy CMS values. Do not move these files
back into `supabase/migrations` or run them automatically. Review the CMS
content in the admin console first, then create a reviewed migration for any
approved changes.

The TypoDocs download-host allowlist change is handled separately by the
versioned migration `20261219213730_allow_typodocs_and_legacy_download_hosts.sql`.
