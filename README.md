# NASFM NERIS Analytic Explorer V1.0
Standalone NASFM-only deployment derived from V4.7b. ArcGIS Maps SDK 5.2, native AI agents and experimental read-only spatial tools. No build or backend.

## Setup
1. Extract into a NEW folder or dedicated GitHub Pages repository (suggested name: nasfm-neris-explorer). Do not overlay the mixed-profile deployment.
2. Register a NASFM OAuth application with the exact deployed URL (including trailing slash if applicable). Enter its public client ID in config.json. Never store a client secret or token.
3. Confirm the supplied WebMap ID and hosted view ID belong to NASFM and the spatial layer ID 0 is Incident Flat. Both spatial.itemId and featureServiceItemId must refer to the same view. Confirm field names in spatial.fields.
4. Generate embeddings for the WebMap. Keep only Incident Flat initially visible. Restrict sensitive fields and sharing at the hosted view level.
5. Serve over HTTPS, open the root URL without an app query parameter, sign in with an authorized NASFM account. Use a fresh browser session for testing.

## Validation
Check unique incident count against layer 0, hidden-layer access, root versus dispatch response semantics, and cross-layer aggregations. Verify slow response, recent-near-place and Senate summary custom tools independently. Recent-near-place returns a limited list, not all matching incident graphics. Senate URL, NAME field and vintage remain provisional. Spatial tools cap queries at 10,000 records; geocoding may require privileges/credits. Native AI answers and map effects are separate from custom graphics. No ETL or feature service changes. Static checks only; live OAuth, embeddings, service IDs, field names and AI execution require browser validation. The existing spatial implementation is retained unchanged.
