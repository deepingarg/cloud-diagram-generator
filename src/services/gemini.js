import { GoogleGenerativeAI } from '@google/generative-ai'

// Models tried in order — first 404 triggers the next, other errors surface immediately
const MODELS = [
  'gemini-2.5-flash-preview-05-20',
  'gemini-2.5-flash-preview-04-17',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
]

// ─── System prompt ────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a cloud solutions architect AI. The user describes a problem or system they want to build. You analyse it and return a cloud architecture diagram as a JSON object — nothing else, no explanation, no markdown.

## Output format (strict JSON, no backticks, no extra text)
{
  "title": "Short architecture title",
  "groups": [
    {
      "id": "unique-kebab-id",
      "label": "Swim Lane Label",
      "parentId": null
    }
  ],
  "nodes": [
    {
      "id": "unique-kebab-id",
      "provider": "aws | gcp | azure | generic",
      "service": "service-name",
      "label": "Display Label",
      "groupId": "parent-group-id or null"
    }
  ],
  "connections": [
    {
      "from": "node-or-group-id",
      "to": "node-or-group-id",
      "label": "optional label",
      "style": "solid | dashed"
    }
  ]
}

## Provider + service reference (use EXACTLY these values)

AWS compute: ec2, lambda, ecs, eks, fargate, apprunner, elasticbeanstalk, batch
AWS storage: s3, efs, glacier, backup
AWS database: rds, aurora, dynamodb, elasticache, redshift, neptune, documentdb, opensearch, memorydb, timestream
AWS networking: vpc, route53, cloudfront, alb, elb, nlb, apigateway, appsync, waf, shield, globalaccelerator
AWS messaging: sqs, sns, eventbridge, stepfunctions, msk, kinesis, kinesisfirehose, mq, ses
AWS AI/ML: bedrock, sagemaker, rekognition, textract, comprehend, kendra, lex
AWS analytics: glue, athena, emr, quicksight, lakeformation
AWS security: iam, cognito, secretsmanager, kms, acm, guardduty, sso
AWS devops: cloudwatch, cloudtrail, cloudformation, codepipeline, xray, amplify

Azure compute: vm, aks, functions, appservice, containerinstances, springapps, staticwebapps
Azure storage: blob, adls, files, disks
Azure database: sqldb, cosmos, postgresql, mysql, rediscache, synapse, aisearch
Azure networking: virtualnetwork, frontdoor, appgateway, trafficmanager, cdn, firewall, expressroute
Azure messaging: servicebus, eventhub, eventgrid, apim, logicapps, relay
Azure AI/ML: openai, aistudio, cognitiveservices, mlworkspace, botservice, speech, language
Azure analytics: databricks, datafactory, streamanalytics, purview, powerbi
Azure security: activedirectory, keyvault, defender, sentinel, managedidentity, b2c
Azure devops: devops, monitor

GCP: gke, cloudrun, functions, cloudsql, firestore, bigquery, pubsub, storage, vertexai, dataflow, spanner, loadbalancer

Generic / AI:
- User/client: user, mobile, browser
- Auth: okta, auth
- Gateway: gateway
- Cache/DB: redis, postgres, mysql, mongo, kafka, rabbitmq, queue, database
- Container: k8s, container, docker
- AI services: openai, gpt4, anthropic, gemini, huggingface, ollama, llama, embedding, ml
- RAG: rag, retriever, chunker, embedder, reranker, docloader, knowledgebase
- Vector DB: pinecone, weaviate, qdrant, milvus, pgvector, elasticvector, vectordb
- Orchestrator: langchain, langgraph, llamaindex, orchestrator, agent, router, guardrails
- Observability: langsmith, grafana, prometheus, datadog, monitor
- Security: vault, sharepoint, terraform
- Infra: server, cdn, dns, firewall, cicd, github

## Rules
- IDs must be unique, lowercase kebab-case, no spaces
- Group parentId = null for top-level, or the parent group's id for nested
- Every node groupId must match a group id (or null for top-level nodes)
- Every connection from/to must reference a valid node or group id
- Prefer specific services over generic ones
- Use dashed style for async, event-driven, or optional connections
- Create logical swim lanes (e.g. "Frontend", "API Layer", "Data Layer", "AI Layer", "Security")
- Aim for 8-25 nodes for a clear, readable diagram`

// ─── JSON → DSL converter ─────────────────────────────────────────────────────
function jsonToDSL(arch) {
  const lines = []
  lines.push(`// ${arch.title || 'Architecture Diagram'}`)
  lines.push('')

  const groupChildren = {}
  const topLevelGroups = []
  const topLevelNodes = []

  for (const g of (arch.groups || [])) {
    groupChildren[g.id] = { nodes: [], groups: [] }
  }

  for (const g of (arch.groups || [])) {
    if (g.parentId && groupChildren[g.parentId]) {
      groupChildren[g.parentId].groups.push(g)
    } else {
      topLevelGroups.push(g)
    }
  }

  for (const n of (arch.nodes || [])) {
    if (n.groupId && groupChildren[n.groupId]) {
      groupChildren[n.groupId].nodes.push(n)
    } else {
      topLevelNodes.push(n)
    }
  }

  function writeNode(n, indent = '') {
    lines.push(`${indent}${n.provider}.${n.service} ${n.id} "${n.label}"`)
  }

  function writeGroup(g, indent = '') {
    lines.push(`${indent}group ${g.id} "${g.label}" {`)
    const ch = groupChildren[g.id] || { nodes: [], groups: [] }
    for (const child of ch.groups) writeGroup(child, indent + '  ')
    for (const node of ch.nodes)   writeNode(node,  indent + '  ')
    lines.push(`${indent}}`)
    lines.push('')
  }

  for (const g of topLevelGroups) writeGroup(g)
  for (const n of topLevelNodes)  writeNode(n)
  if (topLevelNodes.length) lines.push('')

  for (const c of (arch.connections || [])) {
    const style = c.style === 'dashed' ? ' [dashed]' : ''
    const label = c.label ? ` "${c.label}"` : ''
    lines.push(`${c.from} -> ${c.to}${style}${label}`)
  }

  return lines.join('\n').trim()
}

// ─── Smart model runner ───────────────────────────────────────────────────────
async function runWithFallback(apiKey, buildModel, prompt) {
  const genAI = new GoogleGenerativeAI(apiKey)
  let lastErr
  for (const modelName of MODELS) {
    const model = genAI.getGenerativeModel(buildModel(modelName))
    try {
      const result = await model.generateContent(prompt)
      return result.response.text().trim()
    } catch (e) {
      const msg = e.message || ''
      if (msg.includes('404') || msg.includes('503') || msg.includes('not found') || msg.includes('not available') || msg.includes('overloaded') || msg.includes('high demand')) {
        lastErr = e
        continue
      }
      throw e
    }
  }
  throw lastErr || new Error('No Gemini model available for this API key.')
}

// ─── Error formatter ─────────────────────────────────────────────────────────
function friendlyError(e) {
  const msg = e.message || ''
  if (msg.includes('503') || msg.includes('overloaded') || msg.includes('high demand')) {
    return 'All Gemini models are currently overloaded. Please wait 30 seconds and try again.'
  }
  if (msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
    const retryMatch = msg.match(/retry in (\d+)/)
    const wait = retryMatch ? ` Wait ${retryMatch[1]}s and try again.` : ' Wait a minute and try again.'
    return `Free tier quota exceeded.${wait} Enable billing at console.cloud.google.com for higher limits.`
  }
  if (msg.includes('403') || msg.includes('API_KEY_INVALID')) {
    return 'Invalid API key. Check your key at aistudio.google.com/app/apikey.'
  }
  if (msg.includes('404') || msg.includes('not found')) {
    return `Model not available. Try a different API key or project.`
  }
  return msg || 'Unknown error — check the browser console.'
}

// ─── Public API ───────────────────────────────────────────────────────────────
export async function generateDiagram(apiKey, userProblem) {
  if (!apiKey?.trim()) throw new Error('Gemini API key required. Click the gear icon to add it.')

  const prompt = `${SYSTEM_PROMPT}\n\n## User problem / requirement\n${userProblem}\n\nReturn ONLY the JSON object:`
  const modelConfig = (name) => ({
    model: name,
    generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
  })

  try {
    let raw = await runWithFallback(apiKey.trim(), modelConfig, prompt)
    raw = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()
    const arch = JSON.parse(raw)
    return { dsl: jsonToDSL(arch), arch, title: arch.title }
  } catch (e) {
    if (e instanceof SyntaxError) throw new Error('Gemini returned invalid JSON. Try rephrasing your description.')
    throw new Error(friendlyError(e))
  }
}

export async function improveDiagram(apiKey, currentDSL, instruction) {
  if (!apiKey?.trim()) throw new Error('Gemini API key required.')

  const prompt = `${SYSTEM_PROMPT}

## Current diagram DSL
${currentDSL}

## Modification instruction
${instruction}

Apply the change to the architecture and return the complete updated JSON object:`

  const modelConfig = (name) => ({
    model: name,
    generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
  })

  try {
    let raw = await runWithFallback(apiKey.trim(), modelConfig, prompt)
    raw = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()
    const arch = JSON.parse(raw)
    return { dsl: jsonToDSL(arch), arch, title: arch.title }
  } catch (e) {
    if (e instanceof SyntaxError) throw new Error('Gemini returned invalid JSON. Try rephrasing your instruction.')
    throw new Error(friendlyError(e))
  }
}
