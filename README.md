# Proposta per TractoLabel

Sito privato di FORM. Le pagine e le immagini stanno in `pacchetto.bin`, cifrato: si apre in fase di build con la variabile `CHIAVE_SITO` di Vercel.

- `middleware.js`: fa entrare solo chi arriva dal link segreto
- `api/apri.js`: controlla il codice del caveau (`CODICE_CAVEAU`)
- `costruisci.mjs`: apre il pacchetto e prepara il sito
