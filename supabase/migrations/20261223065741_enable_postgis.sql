-- PostGIS adds map points and distance search.
-- It lives in the extensions schema so its helper tables stay out of the public API.
create extension if not exists postgis with schema extensions;
