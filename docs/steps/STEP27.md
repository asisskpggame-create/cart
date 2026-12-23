# STEP27 partial
- Tokenized RSVP retries serialized by PostgreSQL transaction advisory lock per event/guest; existing response returned, not overwritten. Anonymous RSVP remains non-deduplicated; historical duplicates untouched.
- Process-local bounded rate limits: RSVP 20/min/IP, authenticated upload 10/min/IP. Proxy and distributed deployment need configuration.
- Owner-scoped project read API; editor hydration not wired yet.
- Query strings removed from access logs and referrer policy tightened.
- Media ownership, private access, quotas, database integration tests and full build remain open.
