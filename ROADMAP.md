# Implementačný plán

## Fáza 1 – MVP (aktuálny rozsah)

- [x] React + TypeScript + Vite + Tailwind CSS, PWA manifest a service worker.
- [x] Responzívny slovenský dashboard s progresom, denným/týždenným cieľom, aktivitami a míľnikmi.
- [x] Editovateľná lokálna roadmapa, prepínanie stavu lekcie, pridanie oblasti a lekcie.
- [x] Časovač založený na časovej pečiatke, história relácií a manuálny študijný denník (reláciu možno uložiť aj po zamknutí zariadenia).
- [x] Poznámky s vyhľadávaním a lokálne ukladanie.
- [x] JSON export/import so zlúčením, CSV export relácií.
- [x] Supabase Auth magic link a počiatočná PostgreSQL/RLS migrácia.
- [ ] Per-user cloud CRUD/synchronizácia roadmapy, poznámok a relácií.
- [ ] E2E konfliktové riešenie a offline fronta zmien.

## Fáza 2 – ďalšie vydanie

- Skill Matrix (0–5, potvrdenie používateľom), software library, verzované REST API, OpenAPI validácia, návrhy zmien roadmapy, schvaľovací tok, tokeny s obmedzenými právami, rate limiting, audit log a návrat roadmapy.
- Supabase Edge Functions/serverová vrstva pre dôverné API tokeny. Secret/service-role kľúče nikdy nebudú vo Vite klientovi.

## Fáza 3 – ďalšie vydanie

- Simulované forenzné laboratóriá a reporty, portfólio, kariérny tracker, porovnávanie skill gapov, podrobnejšie štatistiky a synchronizácia offline zmien.

## Počiatočný plán

Orientácia na štart 4. januára 2027 a približne 60 minút denne. Začína sa princípmi digitálnej forenziky a pokračuje systémovými artefaktmi, reakciou na incidenty a bezpečnostnými základmi. Oblasti a lekcie možno priebežne rozširovať. Ukážkové lekcie sú úvodný obsah, nie overený sylabus TryHackMe.

## Súčasný stav dát

UI roadmapa, relácie a poznámky sú lokálne v prehliadači. Supabase Auth a databázová schéma sú pripravené voliteľne; samotné dáta sa v tomto vydaní ešte nesynchronizujú do cloudu. Pred konfiguráciou projektu použite JSON zálohu.
