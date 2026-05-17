/**
 * Service registry
 * Priority: Simple Icons brand logo → lucide-react conceptual icon
 * Every service has an iconName so nothing ever shows a blank shape.
 */
const SI = 'https://cdn.simpleicons.org'

export const PROVIDER_LOGOS = {
  aws:     `${SI}/amazonaws/FF9900`,
  gcp:     `${SI}/googlecloud/4285F4`,
  azure:   `${SI}/microsoftazure/0078D4`,
  generic: null,
}
export const PROVIDER_COLORS = { aws:'#ff9900', gcp:'#4285f4', azure:'#0078d4', generic:'#14b8a6' }
export const PROVIDER_LABELS = { aws:'AWS', gcp:'GCP', azure:'Azure', generic:'' }

function hexR(h){return parseInt(h.slice(0,2),16)}
function hexG(h){return parseInt(h.slice(2,4),16)}
function hexB(h){return parseInt(h.slice(4,6),16)}

// si = has a Simple Icons slug (CDN) + lucide fallback icon
const si = (slug, hex, label, iconName) => ({
  logoUrl: `${SI}/${slug}/${hex}`, label, iconName,
  color:`#${hex}`, bg:`rgba(${hexR(hex)},${hexG(hex)},${hexB(hex)},0.10)`,
})
// li = lucide only (no reliable CDN icon)
const li = (hex, label, iconName) => ({
  logoUrl: null, label, iconName,
  color:`#${hex}`, bg:`rgba(${hexR(hex)},${hexG(hex)},${hexB(hex)},0.10)`,
})

export const SERVICE_REGISTRY = {

  // ── AWS Compute ──────────────────────────────────────────────────────────
  'aws.ec2':              si('amazonec2',           'FF9900', 'EC2',               'Server'),
  'aws.lambda':           si('awslambda',           'FF9900', 'Lambda',            'Zap'),
  'aws.ecs':              si('amazonecs',           'FF9900', 'ECS',               'Box'),
  'aws.eks':              si('amazoneks',           'FF9900', 'EKS',               'Layers'),
  'aws.fargate':          si('awsfargate',          'FF9900', 'Fargate',           'Server'),
  'aws.apprunner':        li('FF9900', 'App Runner',          'Play'),
  'aws.elasticbeanstalk': li('FF9900', 'Elastic Beanstalk',  'Code2'),
  'aws.batch':            li('FF9900', 'Batch',               'List'),

  // ── AWS Storage ──────────────────────────────────────────────────────────
  'aws.s3':               si('amazons3',            'FF9900', 'S3',                'Archive'),
  'aws.efs':              li('FF9900', 'EFS',                  'Share2'),
  'aws.glacier':          li('FF9900', 'S3 Glacier',           'Archive'),
  'aws.backup':           li('FF9900', 'Backup',               'Save'),

  // ── AWS Database ─────────────────────────────────────────────────────────
  'aws.rds':              si('amazonrds',           'FF9900', 'RDS',               'Database'),
  'aws.aurora':           li('FF9900', 'Aurora',               'Database'),
  'aws.dynamodb':         si('amazondynamodb',      'FF9900', 'DynamoDB',          'Database'),
  'aws.elasticache':      si('amazonelasticache',   'FF9900', 'ElastiCache',       'Zap'),
  'aws.redshift':         si('amazonredshift',      'FF9900', 'Redshift',          'Database'),
  'aws.neptune':          li('FF9900', 'Neptune',              'Share2'),
  'aws.documentdb':       li('FF9900', 'DocumentDB',           'FileText'),
  'aws.opensearch':       si('amazonopensearch',    'FF9900', 'OpenSearch',        'Search'),
  'aws.memorydb':         li('FF9900', 'MemoryDB',             'Database'),
  'aws.timestream':       li('FF9900', 'Timestream',           'Clock'),

  // ── AWS Networking ───────────────────────────────────────────────────────
  'aws.vpc':              li('FF9900', 'VPC',                  'Network'),
  'aws.route53':          si('amazonroute53',       'FF9900', 'Route 53',          'Globe'),
  'aws.cloudfront':       si('amazoncloudfront',    'FF9900', 'CloudFront',        'Globe'),
  'aws.alb':              li('FF9900', 'ALB',                  'Shuffle'),
  'aws.elb':              li('FF9900', 'ELB',                  'Shuffle'),
  'aws.nlb':              li('FF9900', 'NLB',                  'Shuffle'),
  'aws.apigateway':       si('amazonapigateway',    'FF9900', 'API Gateway',       'Globe'),
  'aws.appsync':          li('FF9900', 'AppSync',              'RefreshCw'),
  'aws.waf':              li('FF9900', 'WAF',                  'Shield'),
  'aws.shield':           li('FF9900', 'Shield',               'ShieldCheck'),
  'aws.globalaccelerator':li('FF9900', 'Global Accelerator',   'Zap'),

  // ── AWS Messaging ────────────────────────────────────────────────────────
  'aws.sqs':              si('amazonsqs',           'FF9900', 'SQS',               'MessageSquare'),
  'aws.sns':              si('amazonsns',           'FF9900', 'SNS',               'Bell'),
  'aws.eventbridge':      si('amazoneventbridge',   'FF9900', 'EventBridge',       'Zap'),
  'aws.stepfunctions':    li('FF9900', 'Step Functions',       'GitBranch'),
  'aws.mq':               si('amazonmq',            'FF9900', 'Amazon MQ',         'MessageCircle'),
  'aws.msk':              li('FF9900', 'MSK',                  'Activity'),
  'aws.kinesis':          si('amazonkinesis',       'FF9900', 'Kinesis',           'Activity'),
  'aws.kinesisfirehose':  li('FF9900', 'Kinesis Firehose',     'Activity'),
  'aws.ses':              si('amazonsimpleemailservice','FF9900','SES',            'Mail'),

  // ── AWS AI / ML ──────────────────────────────────────────────────────────
  'aws.bedrock':          li('FF9900', 'Bedrock',              'Brain'),
  'aws.sagemaker':        si('amazonsagemaker',     'FF9900', 'SageMaker',         'Brain'),
  'aws.rekognition':      li('FF9900', 'Rekognition',          'Eye'),
  'aws.textract':         li('FF9900', 'Textract',             'FileText'),
  'aws.comprehend':       li('FF9900', 'Comprehend',           'BookOpen'),
  'aws.kendra':           li('FF9900', 'Kendra',               'Search'),
  'aws.lex':              li('FF9900', 'Lex',                  'MessageCircle'),

  // ── AWS Analytics ────────────────────────────────────────────────────────
  'aws.glue':             li('FF9900', 'Glue',                 'Wrench'),
  'aws.athena':           si('amazonathena',        'FF9900', 'Athena',            'Search'),
  'aws.emr':              li('FF9900', 'EMR',                  'Activity'),
  'aws.quicksight':       li('FF9900', 'QuickSight',           'BarChart2'),
  'aws.lakeformation':    li('FF9900', 'Lake Formation',       'Database'),

  // ── AWS Security ─────────────────────────────────────────────────────────
  'aws.iam':              li('FF9900', 'IAM',                  'Users'),
  'aws.cognito':          si('amazoncognito',       'FF9900', 'Cognito',           'UserCheck'),
  'aws.secretsmanager':   li('FF9900', 'Secrets Manager',      'Key'),
  'aws.kms':              li('FF9900', 'KMS',                  'Lock'),
  'aws.acm':              li('FF9900', 'ACM',                  'Award'),
  'aws.guardduty':        li('FF9900', 'GuardDuty',            'Shield'),
  'aws.sso':              li('FF9900', 'IAM Identity Center',  'LogIn'),

  // ── AWS DevOps ───────────────────────────────────────────────────────────
  'aws.cloudwatch':       si('amazoncloudwatch',    'FF9900', 'CloudWatch',        'Activity'),
  'aws.cloudtrail':       li('FF9900', 'CloudTrail',           'List'),
  'aws.cloudformation':   si('awscloudformation',   'FF9900', 'CloudFormation',    'Layers'),
  'aws.codepipeline':     si('awscodepipeline',     'FF9900', 'CodePipeline',      'GitBranch'),
  'aws.xray':             li('FF9900', 'X-Ray',                'Crosshair'),
  'aws.amplify':          si('awsamplify',          'FF9900', 'Amplify',           'Smartphone'),

  // ── Azure Compute ────────────────────────────────────────────────────────
  'azure.vm':                 li('0078D4', 'Virtual Machines',   'Server'),
  'azure.aks':                li('0078D4', 'AKS',                'Layers'),
  'azure.functions':          si('azurefunctions',  '0078D4', 'Functions',          'Zap'),
  'azure.appservice':         li('0078D4', 'App Service',        'Globe'),
  'azure.containerinstances': li('0078D4', 'Container Instances','Box'),
  'azure.springapps':         li('0078D4', 'Spring Apps',        'Code2'),
  'azure.staticwebapps':      li('0078D4', 'Static Web Apps',    'Globe'),

  // ── Azure Storage ────────────────────────────────────────────────────────
  'azure.blob':    li('0078D4', 'Blob Storage',    'Archive'),
  'azure.adls':    li('0078D4', 'ADLS',            'Database'),
  'azure.files':   li('0078D4', 'Azure Files',     'FolderOpen'),
  'azure.disks':   li('0078D4', 'Managed Disks',   'HardDrive'),

  // ── Azure Database ───────────────────────────────────────────────────────
  'azure.sqldb':      li('0078D4', 'SQL Database',   'Database'),
  'azure.cosmos':     si('azurecosmosdb',  '0078D4', 'Cosmos DB',  'Database'),
  'azure.postgresql': si('postgresql',     '4169E1', 'PostgreSQL', 'Database'),
  'azure.mysql':      si('mysql',          '4479A1', 'MySQL',      'Database'),
  'azure.rediscache': si('redis',          'FF4438', 'Redis Cache','Zap'),
  'azure.synapse':    li('0078D4', 'Synapse',         'Activity'),
  'azure.aisearch':   li('0078D4', 'AI Search',       'Search'),

  // ── Azure Networking ─────────────────────────────────────────────────────
  'azure.virtualnetwork': li('0078D4', 'Virtual Network',  'Network'),
  'azure.frontdoor':      li('0078D4', 'Front Door',       'Globe'),
  'azure.appgateway':     li('0078D4', 'App Gateway',      'Shuffle'),
  'azure.trafficmanager': li('0078D4', 'Traffic Manager',  'Shuffle'),
  'azure.cdn':            li('0078D4', 'CDN',              'Globe'),
  'azure.firewall':       li('0078D4', 'Firewall',         'Shield'),
  'azure.expressroute':   li('0078D4', 'ExpressRoute',     'Zap'),

  // ── Azure Messaging ──────────────────────────────────────────────────────
  'azure.servicebus':  li('0078D4', 'Service Bus',    'MessageSquare'),
  'azure.eventhub':    li('0078D4', 'Event Hubs',     'Activity'),
  'azure.eventgrid':   li('0078D4', 'Event Grid',     'Zap'),
  'azure.apim':        li('0078D4', 'API Management', 'Globe'),
  'azure.logicapps':   li('0078D4', 'Logic Apps',     'GitBranch'),
  'azure.relay':       li('0078D4', 'Relay',          'ArrowLeftRight'),

  // ── Azure AI / ML ────────────────────────────────────────────────────────
  'azure.openai':            si('openai',  '412991', 'Azure OpenAI',       'Brain'),
  'azure.aistudio':          li('0078D4', 'AI Studio',           'Brain'),
  'azure.cognitiveservices': li('0078D4', 'Cognitive Services',  'Brain'),
  'azure.mlworkspace':       li('0078D4', 'ML Workspace',        'Brain'),
  'azure.botservice':        li('0078D4', 'Bot Service',         'MessageCircle'),
  'azure.speech':            li('0078D4', 'Speech',              'Mic'),
  'azure.language':          li('0078D4', 'Language',            'BookOpen'),

  // ── Azure Analytics ──────────────────────────────────────────────────────
  'azure.databricks':      si('databricks',  'FF3621', 'Databricks',      'Zap'),
  'azure.datafactory':     li('0078D4', 'Data Factory',    'Wrench'),
  'azure.streamanalytics': li('0078D4', 'Stream Analytics','Activity'),
  'azure.purview':         li('0078D4', 'Purview',          'Search'),
  'azure.powerbi':         si('powerbi',     'F2C811', 'Power BI',        'BarChart2'),

  // ── Azure Security ───────────────────────────────────────────────────────
  'azure.activedirectory':  li('0078D4', 'Active Directory',  'Users'),
  'azure.keyvault':         li('0078D4', 'Key Vault',          'Key'),
  'azure.defender':         li('0078D4', 'Defender',           'Shield'),
  'azure.sentinel':         li('0078D4', 'Sentinel',           'ShieldCheck'),
  'azure.managedidentity':  li('0078D4', 'Managed Identity',   'UserCheck'),
  'azure.b2c':              li('0078D4', 'B2C',                'Users'),

  // ── Azure DevOps ─────────────────────────────────────────────────────────
  'azure.devops':  si('azuredevops',  '0078D4', 'Azure DevOps', 'GitBranch'),
  'azure.monitor': li('0078D4', 'Monitor',               'Activity'),

  // ── GCP Compute ──────────────────────────────────────────────────────────
  'gcp.gke':       li('4285F4', 'GKE',            'Layers'),
  'gcp.cloudrun':  li('4285F4', 'Cloud Run',       'Play'),
  'gcp.functions': li('4285F4', 'Cloud Functions', 'Zap'),

  // ── GCP Database ─────────────────────────────────────────────────────────
  'gcp.cloudsql':  li('4285F4', 'Cloud SQL',  'Database'),
  'gcp.firestore': li('4285F4', 'Firestore',   'Database'),
  'gcp.spanner':   li('4285F4', 'Spanner',     'Database'),

  // ── GCP Analytics ────────────────────────────────────────────────────────
  'gcp.bigquery':  si('googlebigquery', '4285F4', 'BigQuery',      'BarChart2'),
  'gcp.pubsub':    li('4285F4', 'Pub/Sub',         'Bell'),
  'gcp.dataflow':  li('4285F4', 'Dataflow',         'Activity'),
  'gcp.storage':   li('4285F4', 'Cloud Storage',    'Archive'),

  // ── GCP AI / Networking ──────────────────────────────────────────────────
  'gcp.vertexai':     li('4285F4', 'Vertex AI',     'Brain'),
  'gcp.loadbalancer': li('4285F4', 'Load Balancing', 'Shuffle'),

  // ── Generic Client ───────────────────────────────────────────────────────
  'generic.user':    li('6366f1', 'User',       'User'),
  'generic.mobile':  li('6366f1', 'Mobile App', 'Smartphone'),
  'generic.browser': li('3b82f6', 'Browser',    'Globe'),

  // ── Generic Auth / Gateway ───────────────────────────────────────────────
  'generic.okta':    si('okta',    '007DC1', 'Okta',        'Shield'),
  'generic.auth':    li('6366f1', 'Auth',                   'Lock'),
  'generic.gateway': li('8b5cf6', 'API Gateway',            'Globe'),

  // ── Generic DB / Cache ───────────────────────────────────────────────────
  'generic.redis':     si('redis',      'FF4438', 'Redis',      'Zap'),
  'generic.postgres':  si('postgresql', '4169E1', 'PostgreSQL', 'Database'),
  'generic.mysql':     si('mysql',      '4479A1', 'MySQL',      'Database'),
  'generic.mongo':     si('mongodb',    '47A248', 'MongoDB',    'Database'),
  'generic.kafka':     si('apachekafka','231F20', 'Kafka',      'Activity'),
  'generic.rabbitmq':  si('rabbitmq',   'FF6600', 'RabbitMQ',   'MessageCircle'),
  'generic.queue':     li('f59e0b', 'Queue',                    'MessageSquare'),
  'generic.database':  li('6b7280', 'Database',                 'Database'),

  // ── Generic Infra ────────────────────────────────────────────────────────
  'generic.k8s':        si('kubernetes',    '326CE5', 'Kubernetes', 'Layers'),
  'generic.container':  si('docker',        '2496ED', 'Container',  'Box'),
  'generic.docker':     si('docker',        '2496ED', 'Docker',     'Box'),
  'generic.server':     li('6b7280', 'Server',                      'Server'),
  'generic.cdn':        li('3b82f6', 'CDN',                         'Globe'),
  'generic.dns':        li('3b82f6', 'DNS',                         'Globe'),
  'generic.firewall':   li('ef4444', 'Firewall',                    'Shield'),
  'generic.cicd':       si('githubactions', '2088FF', 'CI/CD',      'GitBranch'),
  'generic.github':     si('github',        '181717', 'GitHub',     'Code2'),
  'generic.terraform':  si('terraform',     '7B42BC', 'Terraform',  'Layers'),
  'generic.vault':      si('vault',         'FFCF25', 'Vault',      'Lock'),

  // ── Generic AI / LLM ─────────────────────────────────────────────────────
  'generic.openai':      si('openai',       '412991', 'OpenAI',      'Brain'),
  'generic.gpt4':        si('openai',       '412991', 'GPT-4',       'Brain'),
  'generic.anthropic':   si('anthropic',    'D4A27F', 'Anthropic',   'Brain'),
  'generic.gemini':      si('googlegemini', '8E75B2', 'Gemini',      'Brain'),
  'generic.huggingface': si('huggingface',  'FFD21E', 'HuggingFace', 'Brain'),
  'generic.ollama':      li('6366f1', 'Ollama',                      'Brain'),
  'generic.llama':       li('6366f1', 'Llama',                       'Brain'),
  'generic.embedding':   li('8b5cf6', 'Embeddings',                  'Hash'),
  'generic.ml':          li('6366f1', 'ML Model',                    'Brain'),

  // ── RAG Pipeline ─────────────────────────────────────────────────────────
  'generic.rag':           li('8b5cf6', 'RAG Pipeline',   'Search'),
  'generic.retriever':     li('6366f1', 'Retriever',       'Search'),
  'generic.chunker':       li('f59e0b', 'Chunker',         'Scissors'),
  'generic.embedder':      li('8b5cf6', 'Embedder',        'Hash'),
  'generic.reranker':      li('6366f1', 'Re-ranker',       'BarChart2'),
  'generic.docloader':     li('64748b', 'Doc Loader',      'FileText'),
  'generic.knowledgebase': li('6366f1', 'Knowledge Base',  'BookOpen'),

  // ── Vector DB ────────────────────────────────────────────────────────────
  'generic.pinecone':     si('pinecone',  '000000', 'Pinecone',      'Database'),
  'generic.weaviate':     li('3b82f6', 'Weaviate',                   'Database'),
  'generic.qdrant':       li('ef4444', 'Qdrant',                     'Database'),
  'generic.milvus':       li('00A1EA', 'Milvus',                     'Database'),
  'generic.pgvector':     si('postgresql','4169E1', 'pgvector',      'Database'),
  'generic.elasticvector':si('elastic',  '005571', 'Elastic Vector', 'Search'),
  'generic.vectordb':     li('6366f1', 'Vector DB',                  'Database'),

  // ── Orchestrators ────────────────────────────────────────────────────────
  'generic.langchain':   si('langchain',  '1C3C3C', 'LangChain',   'Link'),
  'generic.langgraph':   li('1C3C3C', 'LangGraph',                  'Network'),
  'generic.llamaindex':  li('6366f1', 'LlamaIndex',                  'Layers'),
  'generic.orchestrator':li('8b5cf6', 'Orchestrator',               'GitBranch'),
  'generic.agent':       li('6366f1', 'AI Agent',                   'Brain'),
  'generic.router':      li('8b5cf6', 'Router',                     'Shuffle'),
  'generic.guardrails':  li('ef4444', 'Guardrails',                 'Shield'),

  // ── Observability ────────────────────────────────────────────────────────
  'generic.langsmith':   li('1C3C3C', 'LangSmith',   'Activity'),
  'generic.grafana':     si('grafana',    'F46800', 'Grafana',    'BarChart2'),
  'generic.prometheus':  si('prometheus', 'E6522C', 'Prometheus', 'Activity'),
  'generic.datadog':     si('datadog',    '632CA6', 'Datadog',    'Activity'),
  'generic.monitor':     li('3b82f6', 'Monitor',                  'Activity'),
  'generic.sharepoint':  si('microsoftsharepoint','0078D4','SharePoint','FolderOpen'),
}

export function getServiceMeta(provider, service) {
  const key = `${provider}.${service}`
  if (SERVICE_REGISTRY[key]) return SERVICE_REGISTRY[key]
  for (const [k, v] of Object.entries(SERVICE_REGISTRY)) {
    if (k.endsWith(`.${service}`)) return v
  }
  const colors = { aws:'FF9900', gcp:'4285F4', azure:'0078D4', generic:'6366f1' }
  const hex = colors[provider] || '6366f1'
  return {
    logoUrl: null, iconName: 'Cloud', label: service,
    color:`#${hex}`, bg:`rgba(${hexR(hex)},${hexG(hex)},${hexB(hex)},0.10)`,
  }
}
