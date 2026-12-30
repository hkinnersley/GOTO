# goto

The map of places worth going to. London, York and Cambridge, with New York on the way.

- `site/` – the web app, published by `.github/workflows/deploy.yml`
- Supabase details come from GitHub Secrets (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) and are written into `site/config.js` at publish time. They are never stored in the code.
