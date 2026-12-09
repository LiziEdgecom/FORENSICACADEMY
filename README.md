# Forensic Academy 2027

Osobná slovenská vzdelávacia aplikácia pre digitálnu forenziku, kybernetickú bezpečnosť a kariérnu prípravu. Ide o MVP pre Fázu 1: dashboard, upraviteľnú študijnú roadmapu, časovaný denník, poznámky, lokálnu zálohu a inštalovateľný PWA základ.

## Spustenie

Požiadavka: Node.js 20.19+ alebo 22.12+ a npm 10+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

V PowerShelli použite `Copy-Item .env.example .env.local`. Bez Supabase nastavení funguje aplikácia v lokálnom režime. Dáta sa ukladajú do úložiska prehliadača; pred vymazaním dát prehliadača si stiahnite JSON zálohu.

## Supabase

1. Doplňte URL projektu a `sb_publishable_...` kľúč do `.env.local` (premenná `VITE_SUPABASE_PUBLISHABLE_KEY`). Rovnaké premenné nastavte vo Verceli pre Production a vytvorte nové nasadenie. Tieto hodnoty sú určené klientovi a prístup chráni RLS. Starší názov `VITE_SUPABASE_ANON_KEY` zostáva podporovaný, ale publishable premenná má prednosť. Chyba `Invalid API key` znamená, že treba overiť klientsky kľúč a URL projektu; zmena hesla používateľa ju nevyrieši.
2. Nikdy nedávajte `sb_secret_...`, heslo databázy ani service-role kľúč do `.env`, frontendového kódu ani repozitára.
3. Použite súbor `supabase/migrations/20261208000000_initial_schema.sql` cez Supabase SQL Editor alebo Supabase CLI.
4. Pre prihlásenie e-mailovým odkazom povoľte Email provider a správne nastavte Site URL a Redirect URLs v Supabase Auth.

Prihlásenie v MVP používa Supabase Auth magic link. Záznamy sa zatiaľ ukladajú lokálne aj po prihlásení; synchronizácia cloudových dát je naplánovaná ako ďalšie vydanie. `.env.local` je ignorovaný Gitom.

## Skripty

```bash
npm run dev
npm run build
npm run lint
npm test
```

## Bezpečnosť a rozsah

Používajte výhradne vlastné alebo autorizované testovacie dáta a verejné forenzné datasety. Neukladajte skutočné policajné dôkazy ani citlivé údaje tretích osôb. Aplikácia nepredstavuje právne ani znalecké usmernenie.

Detaily implementácie a konfigurácie sú v [ROADMAP.md](ROADMAP.md), [API.md](API.md) a [AGENTS.md](AGENTS.md). API kontrakt je v [openapi.yaml](openapi.yaml).
