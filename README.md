# Mein erstes Docker Image

Diese kleine Website zeigt `Doxi_Hero.svg`, den Text `Unser erstes Docker Image funktioniert` und drei Buttons:

1. Screenshot der Website herunterladen
2. ChatGPT mit vorbereitetem Text öffnen
3. Doxis.com öffnen

## Image bauen

Im Ordner dieses Projekts ausführen:

```bash
docker build -t mein-erstes-docker-image .
```

## Container starten

```bash
docker run --name mein-docker-web -p 8080:80 mein-erstes-docker-image
```

Danach im Browser öffnen:

```text
http://localhost:8080
```

## Funktionen prüfen

- Der Screenshot-Button lädt `mein-docker-image-screenshot.png` herunter.
- Der ChatGPT-Button öffnet ChatGPT mit einem Standardtext.
- Der Doxis-Button öffnet `https://doxis.com`.

## Container stoppen und löschen

```bash
docker stop mein-docker-web
docker rm mein-docker-web
```

## Nach Änderungen neu bauen

Wenn du Dateien änderst, musst du das Image neu bauen:

```bash
docker build -t mein-erstes-docker-image .
docker stop mein-docker-web
docker rm mein-docker-web
docker run --name mein-docker-web -p 8080:80 mein-erstes-docker-image
```
