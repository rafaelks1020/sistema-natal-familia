-- As fotos saíram da Vercel para arquivos.natalemfamilia.com.br e album_urls só aceitava o endereço antigo:
-- álbum, Memórias, livro e retrospectiva ficavam vazios (aplicado no banco real em 24/12/2026).
CREATE OR REPLACE FUNCTION album_urls(multiple TEXT, single_url TEXT) RETURNS TEXT[] LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE urls TEXT[] := ARRAY[]::text[]; item JSONB; url TEXT;
  ok CONSTANT TEXT := '^https://([a-zA-Z0-9.-]+[.]public[.]blob[.]vercel-storage[.]com/|(arquivos[.]natalemfamilia[.]com[.]br|natal[.]169-58-196-17[.]sslip[.]io)/f/)';
BEGIN
  BEGIN
    IF jsonb_typeof(multiple::jsonb) = 'array' THEN
      FOR item IN SELECT value FROM jsonb_array_elements(multiple::jsonb) LOOP
        IF jsonb_typeof(item) = 'string' THEN
          url := btrim(item #>> '{}');
          IF url ~ ok AND NOT url = ANY(urls) THEN urls := array_append(urls, url); END IF;
        END IF;
      END LOOP;
    END IF;
  EXCEPTION WHEN invalid_text_representation THEN urls := ARRAY[]::text[];
  END;
  url := btrim(single_url);
  IF url ~ ok AND NOT url = ANY(urls) THEN urls := array_prepend(url, urls); END IF;
  RETURN urls;
END $$;
