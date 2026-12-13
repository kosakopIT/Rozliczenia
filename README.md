# Budżet – powłoka aplikacji (PWA)

Ta strona to tylko **ładowacz** prywatnej aplikacji budżetu domowego, zbudowanej na arkuszu Google
i Google Apps Script. Dzięki niej aplikację można zainstalować na telefonie i komputerze
(„Dodaj do ekranu głównego” / „Zainstaluj”) i używać jej także bez internetu.

**W tym repozytorium nie ma kodu aplikacji ani żadnych danych.** Są tu tylko:

| Plik | Co robi |
|---|---|
| `index.html` | ładowacz: pyta raz o adres wdrożenia Apps Script (zostaje tylko na urządzeniu), pobiera kod aplikacji przez ukrytą ramkę z Apps Script („most”), zapisuje go w IndexedDB i uruchamia |
| `sw.js` | service worker – trzyma na urządzeniu pliki powłoki, żeby start działał offline |
| `manifest.webmanifest` | nazwa, ikony, tryb pełnoekranowy |
| `ikona-*.png`, `ikony.js` | ikony i skrypt, który je rysuje (`node ikony.js`) |

## Jak to działa
1. Logowanie zostaje Google'a: most działa tylko w przeglądarce zalogowanej na konto z dostępem do arkusza,
   a każda funkcja po stronie Apps Script sprawdza konto.
2. Most przyjmuje wiadomości tylko z tej strony (`https://kosakop-budzet.github.io`) i tylko do niej odsyła wyniki.
3. Kod aplikacji i kopia danych są w IndexedDB przeglądarki na urządzeniu. Zmiany zrobione offline czekają
   w kolejce i wysyłają się same po powrocie internetu.
4. Aktualizacje aplikacji przychodzą z Apps Script (nowa wersja wdrożenia) – to repozytorium zmienia się
   tylko przy zmianie powłoki. Po zmianie któregoś pliku tutaj podbij `WERSJA` w `sw.js`.

## Bezpieczeństwo
- **Content-Security-Policy** (meta w `index.html`, ta sama wstawiana do kodu aplikacji): skrypty, style, obrazy
  i połączenia tylko z tej strony, ramka tylko `https://script.google.com` – żadnych zasobów z obcych domen.
- Ładowacz przyjmuje kod aplikacji tylko od ramki mostu (sprawdza nadawcę i domenę Google) i odpowiada tylko
  na adres mostu (nigdy `*`). Osadzony w cudzej stronie nic nie uruchamia.
- Service worker trzyma tylko pliki z tego repozytorium; odpowiedzi mostu i danych nie dotyka.
- W aplikacji: stan synchronizacji (u góry) → **„Wyloguj i usuń dane z tego urządzenia”** – usuwa kod, kopię danych,
  kolejkę zmian i adres. Konto Google wylogowuje się osobno (przeglądarka / Google).
- Opcjonalna **blokada aplikacji** (Ustawienia – koło zębate): PIN / hasło i odcisk palca / twarz; wtedy kopia danych,
  kolejka zmian i odłożone skany są na urządzeniu zaszyfrowane (AES-GCM, klucz z PIN-u przez PBKDF2 albo z WebAuthn PRF).
- Organizacja `kosakop-budzet` jest tylko dla tej powłoki: adres `kosakop-budzet.github.io` dzieli każda strona GitHub Pages
  tej organizacji – **nie dodawać tu innych repozytoriów z Pages**, bo widziałyby dane aplikacji zapisane w przeglądarce.

## Publikacja
GitHub → Settings → Pages → Deploy from a branch → `main` / `/ (root)`.
Adres: https://kosakop-budzet.github.io/Rozliczenia/
