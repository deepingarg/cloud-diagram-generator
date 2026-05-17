# CloudDiagram AI

A cloud architecture diagram generator powered by **Gemini 2.0 Flash**, rendered with **React Flow**, auto-laid-out by **ELK.js**. Inspired by eraser.io.

## Features

- **AI generation** — describe your architecture in plain English, Gemini writes the DSL
- **Architecture patterns** — one-click picker for Monolithic, Microservices, Serverless, Event-Driven
- **Live DSL editor** — Monaco-powered editor with syntax highlighting, autocomplete, and folding
- **Auto layout** — ELK.js hierarchical layout with swim lanes / nested groups
- **Multi-cloud nodes** — AWS, GCP, Azure, and generic service icons (50+ services)
- **Modify existing diagrams** — ask Gemini to evolve an existing diagram
- **Export** — copy DSL or download as `.cloudarch` file

## Quick start

```bash
cd cloud-diagram-generator
npm install
npm run dev
```

Open http://localhost:5173, paste your **Gemini API key** (Settings gear icon), then describe your architecture.

## Get a Gemini API key

Free at https://aistudio.google.com/app/apikey — the key is stored only in your browser's localStorage.

## DSL syntax

```
// Comment

// Swim lane / group
group <id> "<Label>" {
  aws.ec2   <id> "<Label>"
  gcp.gke   <id> "<Label>"
  azure.aks <id> "<Label>"
  generic.server <id> "<Label>"

  // Groups can be nested
  group <nested-id> "<Nested Label>" { ... }
}

// Connections
<from-id> -> <to-id>
<from-id> -> <to-id> "<edge label>"
<from-id> -> <to-id> [dashed]          // async / event-driven
<from-id> -> <to-id> [dashed] "<label>"
```

### Supported providers & services

| Provider | Example services |
|----------|-----------------|
| `aws`    | ec2, lambda, s3, rds, dynamodb, elasticache, sqs, sns, alb, cloudfront, eks, ecs, apigateway, kinesis, redshift, glue, cognito, route53, waf, iam, eventbridge, stepfunctions, ... |
| `gcp`    | gke, cloudrun, functions, cloudsql, firestore, bigquery, pubsub, dataflow, storage, vertexai, spanner, composer, ... |
| `azure`  | aks, functions, appservice, sqldb, cosmos, blob, servicebus, eventhub, frontdoor, apim, keyvault, synapse, openai, ... |
| `generic`| server, database, cache, queue, api, cdn, dns, user, mobile, browser, storage, firewall, gateway, container, k8s, function, monitor, auth, ml |

## Tech stack

| Library | Purpose |
|---------|---------|
| React 18 | UI framework |
| @xyflow/react | Interactive diagram canvas |
| elkjs | Automatic hierarchical layout |
| @google/generative-ai | Gemini 2.0 Flash API |
| @monaco-editor/react | DSL code editor |
| react-split | Resizable split panes |
| lucide-react | Icons |
| Vite | Build tool |

## Project structure

```
src/
├── App.jsx                     # Root – split pane, top bar, toast
├── index.css                   # Design system (CSS variables, utilities)
├── components/
│   ├── ControlPanel.jsx        # AI generate panel + arch pattern picker
│   ├── DiagramCanvas.jsx       # React Flow canvas + ELK layout trigger
│   ├── DSLEditor.jsx           # Monaco editor with DSL language
│   └── nodes/
│       ├── CloudNode.jsx       # Service node (provider-colored)
│       ├── GroupNode.jsx       # Swim lane / group node
│       ├── serviceRegistry.js  # Icon + color map for 50+ services
│       └── index.js
├── services/
│   ├── dslParser.js            # Tokenizer + parser → AST
│   └── gemini.js               # Gemini API wrapper + system prompt
└── utils/
    └── elkLayout.js            # ELK graph builder + layout → RF nodes/edges
```
