# Pokyny pre Codex – Forensic Academy 2027

- Používaj slovenčinu v používateľskom rozhraní a dokumentácii.
- Zachovaj mobile-first prístup, tmavú grafitovo-modrú tému a prístupnosť ovládacích prvkov.
- Pred zmenou preskúmaj existujúci kód a databázové migrácie. Roadmapa sa má načítavať z dátovej vrstvy, nie byť dlhodobo natvrdo definovaná v UI.
- Nikdy nevkladaj `sb_secret_...`, databázové heslá, service-role kľúče ani tokeny do klienta, commitov alebo logov. Klient používa iba publishable/anon kľúč chránený RLS.
- Používateľom zadané študijné záznamy, dátumy relácií a úrovne skillov nemeň ani nemaž automaticky. AI môže pripraviť návrh; aplikácia vyžaduje potvrdenie používateľa.
- Zmenu SQL schémy dodaj ako novú, doprednú migráciu v `supabase/migrations/`; neupravuj aplikovanú migráciu.
- Nepredpokladaj nezdokumentované TryHackMe API. Eviduj URL a používateľom zadaný progres.
- Praktické cvičenia sa týkajú len vlastných zariadení, autorizovaných laboratórií a verejných datasetov.
- Pred odovzdaním vykonaj `npm run build`, `npm run lint` a `npm test`; výsledok uveď presne. Ak runtime/dependencies chýbajú, vysvetli blokáciu.
- Kľúčové produktové hranice a plán sú v `README.md`, `ROADMAP.md` a `API.md`.
