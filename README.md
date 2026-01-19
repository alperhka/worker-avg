# Risikoanalyse Zeebe Workers

This project contains a Node.js worker for the Risikoanalyse BPMN process. It implements the core analysis logic, registers a Zeebe worker for task type `risk-analysis`, and saves results to a slowed-down JSON server.

## Setup

### 1. Slowed-Down JSON Server starten

Du hast den slowed-down-json-server bereits geclont. Starte ihn in einem separaten Terminal:

```bash
cd /path/to/slowed-down-json-server
npm install
npm start
```

Der Server läuft standardmäßig auf Port 3000.

### 2. Worker installieren und starten

```bash
cd "/Users/alperredzepov/Desktop/worker avg"
npm install
```

Erstelle eine `.env` Datei (oder kopiere `.env.example`):

```bash
cp .env.example .env
```

Die `.env` sollte deine Camunda Cloud Credentials enthalten (sind schon in `.env.example` drin).

### 3. Worker starten

```bash
npm start
```

Der Worker verbindet sich mit Camunda Cloud und wartet auf `risk-analysis` Tasks.

## Was der Worker macht

1. **Empfängt** einen Job vom Typ `risk-analysis` von Camunda Zeebe
2. **Analysiert** die Risikodaten mit `analyzeRisk()` (expectedLoad, currentLoad, wetter)
3. **Speichert** das Ergebnis per HTTP POST an den JSON-Server (`http://localhost:3000/results`)
4. **Gibt** die Variablen zurück an Zeebe (riskScore, actionRequired, rerun, recommendation)

## Dateien

- `src/analysis.js` - Kernlogik für Risikoanalyse
- `src/worker.js` - Zeebe Worker mit Camunda Cloud OAuth2 + JSON Server Integration
- `test/analysis.test.js` - Unit-Tests
- `db.json` - Beispiel-Datenbankdatei für JSON-Server (optional, falls du ihn hier starten willst)

## Tests

```bash
npm test
```

## Environment Variablen

- `ZEEBE_ADDRESS` - Camunda Cloud Cluster Address
- `ZEEBE_CLIENT_ID` - OAuth2 Client ID
- `ZEEBE_CLIENT_SECRET` - OAuth2 Client Secret
- `ZEEBE_AUTHORIZATION_SERVER_URL` - OAuth Token Endpoint
- `JSON_SERVER_URL` - URL zum JSON Server (default: `http://localhost:3000/results`)
- `CAMUNDA_LOG_LEVEL` - Log Level (info, debug, warn, error)

## BPMN Mapping

Der Worker verarbeitet die Service Task `Activity_1j135y1` mit `taskDefinition type="risk-analysis"`.

**Input-Variablen:**
- `expectedLoad` (number)
- `currentLoad` (number)
- `wetter` (string)

**Output-Variablen:**
- `riskScore` (number 0-100)
- `actionRequired` (boolean)
- `rerun` (boolean)
- `recommendation` (string)
- `analysisMeta` (object mit diff, expectedLoad, currentLoad, wetter)

## Troubleshooting

**Worker startet nicht:**
- Prüfe, ob `.env` vorhanden ist und die Credentials korrekt sind
- Teste die Verbindung: `npm start` sollte "Starting Risikoanalyse worker..." ausgeben

**JSON Server nicht erreichbar:**
- Starte den slowed-down-json-server: `cd /path/to/slowed-down-json-server && npm start`
- Der Worker funktioniert auch ohne JSON Server (loggt nur eine Warnung)

**Zeebe Job wird nicht gepickt:**
- Stelle sicher, dass der BPMN-Prozess deployed ist
- Task-Type muss exakt `risk-analysis` heißen
