# Autoverhuur

Een webapplicatie om auto's te huren. Klanten reserveren een auto en vragen een huurcontract als PDF aan. Een beheerder beheert de auto's en ziet statistieken.

Project voor Advanced Web Technologies, gemaakt door Mohamed Zouljami.

GitHub: <https://github.com/MohmaedZouljami/autoverhuur> 

## Starten

Nodig: [Node.js](https://nodejs.org) 22 of hoger en [Docker Desktop](https://www.docker.com/products/docker-desktop/), dat moet draaien.

1. Installeer de pakketten:

   ```
   npm install
   ```

2. Maak het bestand `.env` op basis van het voorbeeld:

   ```
   cp .env.example .env
   ```

3. Start alles:

   ```
   npm run run
   ```

Dit start MySQL en Redis in Docker, maakt de tabellen aan, voegt testgegevens toe en start de drie servers. De eerste keer duurt het langer, omdat Docker de images downloadt.

Open daarna <http://localhost:3000>. Stoppen doe je met `Ctrl+C`, en de databases stop je met `docker compose down`.

De poorten 3000, 3001, 3002, 3307 en 6379 moeten vrij zijn.

### Testaccounts

| Rol | E-mailadres | Wachtwoord |
|---|---|---|
| Klant | `alice@test.be` | `geheim123` |
| Beheerder | `admin@autoverhuur.be` | `beheerder123` |

## Scripts

| Commando | Wat het doet |
|---|---|
| `npm run run` | Start alles: databases, migrations, testgegevens en de drie servers |
| `npm test` | Start de databases en voert alle tests uit |
| `npm run migrate` | Voert enkel de migrations uit |
| `npm run seed` | Voegt enkel de testgegevens toe |
| `npm run build` | Maakt een Docker image voor elk van de drie servers |
| `npm run run:docker` | Start alles in Docker, na `npm run build`. Voer daarna één keer `npm run seed` uit voor de testaccounts |
| `npm run stop:docker` | Stopt alle containers |

## Hoe het werkt

```
                      Browser
                         |
                         v
              API-server (poort 3000)
          front-end, gateway, reservaties
             |                      |
      proxy en fetch        fetch met X-API-Key
             v                      v
   Autoservice (3001)     Contractservice (3002)
      CRUD auto's             PDF's maken
             |                      |
             +------- Redis --------+
                         |
           events terug naar de API-server
```

| Server | Map | Database | Taak |
|---|---|---|---|
| API-server | `api-server` | `autoverhuur_api` | Front-end, login, reservaties en gateway |
| Autoservice (intern) | `car-service` | `autoverhuur_cars` | Volledige CRUD voor auto's |
| Contractservice (extern) | `contract-service` | `autoverhuur_contracts` | Huurcontracten als PDF maken |

Elke server is opgesplitst in drie lagen: `api` (routes en validatie), `business` (regels) en `data` (database en andere services).

### Een contract aanvragen

1. De klant vraagt een contract aan. De API-server stuurt de gegevens naar de contractservice en krijgt `202 Accepted` terug. De status is `pending`.
2. De contractservice maakt de PDF op de achtergrond. Er zit bewust een vertraging van 3 seconden in, om een trage taak na te bootsen.
3. De contractservice stuurt het event `contract.ready` of `contract.failed` via Redis.
4. De API-server bewaart het event en past de status van de reservatie aan. De klant kan de PDF downloaden.

De autoservice stuurt de events `car.created`, `car.updated` en `car.deleted`. Alle ontvangen events worden geteld op de pagina Beheer.

### Beveiliging

- Wachtwoorden worden gehasht met bcrypt.
- Na het inloggen krijgt de gebruiker een JWT dat 1 uur geldig is.
- Er zijn twee rollen: `customer` en `admin`. Enkel een beheerder kan auto's wijzigen en statistieken bekijken.
- Rate limiting: 100 aanvragen per minuut per IP-adres, en maximaal 5 mislukte logins per 15 minuten.
- De contractservice aanvaardt de hoofdkey uit `.env` en alle keys die een beheerder aanmaakt. Die keys worden enkel als SHA-256-hash bewaard en kunnen ingetrokken worden.
- De autoservice luistert enkel op `127.0.0.1`, zodat bezoekers altijd via de gateway gaan.

## Zelf testen

### In de browser

1. Log in als Alice, kies een periode en reserveer een auto.
2. Reserveer dezelfde auto opnieuw in dezelfde periode. Dat wordt geweigerd.
3. Klik bij Reservaties op **Contract aanvragen**. De status verandert na enkele seconden vanzelf en je kunt de PDF downloaden.
4. Log in als beheerder en open **Beheer**. Voeg een auto toe, pas hem aan of verwijder hem, en bekijk de tellers.
5. Maak onderaan bij **Beheer** een API-key aan. Test hem op de documentatiepagina bij de contractservice, trek hem in en probeer opnieuw. Je krijgt dan `401`.

### Met de documentatie

Alle routes van de drie servers staan op <http://localhost:3000/docs>. Kies rechtsboven een service.

- **API-server en Autoservice:** voer `POST /auth/login` uit, kopieer het token en plak het bij **Authorize**. De twee services hebben elk hun eigen Authorize.
- **Contractservice:** plak de waarde van `CONTRACT_API_KEY` uit `.env` bij **Authorize**.

### Automatische tests

`npm test` voert 34 tests uit:

| Soort | Bestand | Wat |
|---|---|---|
| Unit | `api-server/tests/price.unit.test.js` | Prijsberekening |
| Unit | `api-server/tests/auth.unit.test.js` | Controle van token en rol |
| Integratie | `api-server/tests/api.integration.test.js` | Routes met een echte database |
| Unit | `car-service/tests/car.unit.test.js` | CRUD van de auto's |
| Contract | `contract-service/tests/contract.test.js` | Antwoorden, PDF en event van de contractservice |
| Integratie | `contract-service/tests/api-key.test.js` | API-keys aanmaken, gebruiken en intrekken |

## Bekende beperkingen

- Redis pub/sub bewaart geen berichten. Staat de API-server uit, dan mist hij het event. Bij het downloaden van de PDF wordt de status daarom alsnog bijgewerkt.
- Stopt de contractservice terwijl hij een PDF maakt, dan blijft dat contract op `pending` staan.
- Boeken twee klanten dezelfde auto op exact hetzelfde moment, dan kunnen beide reservaties lukken. Een transactie met een lock zou dat oplossen.

## Gebruikte technologie

Node.js, Express, Sequelize, MySQL, Redis, JWT, PDFKit, Swagger UI, en HTML, CSS en JavaScript zonder framework.


## Gebruik van AI

Voor dit project heb ik Claude (Anthropic) gebruikt.

- **Uitleg en problemen oplossen:** ik heb Claude gebruikt om onder meer Swagger UI, PDFKit en JWT te begrijpen, en om problemen met Docker, Git en VS Code op te lossen. en sommige terminal uitvoering.

Zelf heb ik het onderwerp en de technologie gekozen, het project opgezet en uitgevoerd, elke stap getest in de terminal en de browser, en fouten opgespoord.