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

## Mobilné pripomienky

Na stránkach Prehľad a Nastavenia je karta „Denná pripomienka štúdia“. Na Androide klepnite na „Zapnúť pripomienky“ a povoľte systémový dotaz. Povolenie je viazané na zariadenie a prehliadač; zopakujte ho na každom požadovanom zariadení. Na iPhone je potrebný iOS 16.4+ a spustenie aplikácie pridanej na plochu. Tlačidlo „Poslať skúšobné upozornenie“ overí aj doručenie cez server, nie iba lokálne povolenie.

Pripomienka na 60 minút štúdia sa odosiela denne o 18:00 v pásme `Europe/Bratislava`, vrátane zmeny letného času. Telefón potrebuje internet a povolené oznámenia. Režim Nerušiť a podmienky siete môžu doručenie oneskoriť. „Vypnúť na tomto zariadení“ odstráni jeho odber.

Backend tvorí migrácia `20261209000000_push_reminders.sql`, Supabase Cron a Edge Function `study-push`. Odbery sú chránené RLS a dostupné iba serveru; používateľské operácie overujú Supabase JWT. Plánovač používa samostatné tajomstvo vo Vault. Zlyhané odoslania sa opakujú v okne 18:00–18:15, neplatné odbery sa odstraňujú. Oznámenie neobsahuje súkromné študijné záznamy.

Pri novom nasadení vygenerujte VAPID pár a nastavte iba v Supabase Secrets `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` a `STUDY_PUSH_CRON_SECRET` z rovnomennej konfigurácie vo Vault (`study_push_cron_secret`). Privátny kľúč nikdy nepatrí do Vite premenných ani Gitu. Existujúci VAPID pár nemeňte bez opätovného prihlásenia zariadení k odberu. Potom nasaďte `supabase functions deploy study-push --use-api`; vypnutá vstavaná JWT brána je nahradená explicitným overením používateľa alebo tajomstva plánovača vo funkcii. Verejná akcia `config` vracia iba verejný VAPID kľúč a čas.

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
