# REST API a integračný kontrakt

OpenAPI 3.1 návrh je v `openapi.yaml`. Prefix budúcich endpointov je `/api/v1`. V MVP ešte nie je nasadený serverový API runtime: špecifikácia je kontrakt pre Fázu 2, nie prísľub dostupného endpointu.

## Bezpečnostný model

- Klient sa autentifikuje cez Supabase Auth JWT. Server overí podpis JWT a používateľa; klientsky publishable key sám osebe nie je autorizácia.
- Budúce Codex/AI tokeny budú hashované na serveri, s scope-ami (`roadmap:read`, `roadmap:propose`, `resources:write`, `software:write`, `skills:propose`, `career:propose`) a odvolaním. Plaintext sa zobrazí iba pri vytvorení.
- AI zápis do roadmapy vytvorí návrh. Aplikácia ho neaplikuje, kým ho používateľ neschváli.
- API odmieta požiadavky meniť historické študijné relácie alebo potvrdiť úroveň používateľského skillu. Deštruktívne operácie nie sú v AI scope.
- Serverová vrstva doplní rate limiting, audit log, validáciu JSON schémou a optimistic concurrency cez `If-Match`/ETag.

## Návrh endpointov

| Metóda | Cesta | Účel |
|---|---|---|
| GET | `/api/v1/roadmap` | Čítanie oblastí, modulov a lekcií |
| POST | `/api/v1/roadmap/modules` | Návrh alebo autorizované pridanie modulu |
| POST | `/api/v1/roadmap/lessons` | Návrh lekcie |
| PATCH | `/api/v1/roadmap/lessons/{id}` | Úprava názvu, popisu, priority či poradia |
| POST | `/api/v1/roadmap/change-requests` | Vytvorenie návrhu zmeny |
| POST | `/api/v1/roadmap/change-requests/{id}/approve` | Používateľské schválenie |
| GET | `/api/v1/progress` | Súhrn progresu bez úpravy histórie |
| GET | `/api/v1/skills` | Čítanie Skill Matrix |
| POST | `/api/v1/skills` | Návrh nového skillu |
| POST | `/api/v1/resources` | Pridanie odkazu/zdroja |
| POST | `/api/v1/software` | Pridanie softvéru |
| POST | `/api/v1/career/job-requirements` | Evidencia požiadaviek ponuky |

## Príklady plánovaných požiadaviek

```bash
curl -H "Authorization: Bearer $FA_API_TOKEN" \
  https://example.invalid/api/v1/roadmap
```

```bash
curl -X POST https://example.invalid/api/v1/roadmap/change-requests \
  -H "Authorization: Bearer $FA_API_TOKEN" -H "Content-Type: application/json" \
  -d '{"operation":"lesson.create","payload":{"section_id":"...","title":"Analýza forenzného obrazu"}}'
```

Odpovede, schémy a stavy HTTP sú špecifikované v `openapi.yaml`. Host `example.invalid` je zámerne nefunkčný príklad; aplikácia zatiaľ API server neposkytuje.
