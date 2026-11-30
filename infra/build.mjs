import { mkdir, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const ref = name => ({ Ref: name })
const attr = (resource, attribute) => ({ 'Fn::GetAtt': [resource, attribute] })
const sub = expression => ({ 'Fn::Sub': expression })
const resource = (Type, Properties, extra = {}) => ({ Type, Properties, ...extra })
const branch = 'main'

const { outputFiles: [lambda] } = await build({
  entryPoints: ['backend/lambda.mjs'],
  platform: 'node',
  format: 'cjs',
  target: 'node24',
  bundle: true,
  write: false,
  external: ['@aws-sdk/client-dynamodb'],
})

const resources = {
  Catalog: resource('AWS::DynamoDB::Table', {
    BillingMode: 'PAY_PER_REQUEST',
    AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
    KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
    SSESpecification: { SSEEnabled: true },
  }),
  Hosting: resource('AWS::Amplify::App', {
    Name: ref('AWS::StackName'),
    Platform: 'WEB',
    CustomHeaders: [
      'customHeaders:',
      '  - pattern: "**/*"',
      '    headers:',
      '      - key: "X-Content-Type-Options"',
      '        value: "nosniff"',
      '      - key: "Referrer-Policy"',
      '        value: "strict-origin-when-cross-origin"',
      '      - key: "X-Frame-Options"',
      '        value: "DENY"',
    ].join('\n'),
  }),
  HostingBranch: resource('AWS::Amplify::Branch', {
    AppId: attr('Hosting', 'AppId'),
    BranchName: branch,
    EnableAutoBuild: false,
    Stage: 'PRODUCTION',
  }),
  LogGroup: resource('AWS::Logs::LogGroup', {
    LogGroupName: sub('/aws/lambda/${AWS::StackName}-api'),
    RetentionInDays: 7,
  }),
  ExecutionRole: resource('AWS::IAM::Role', {
    AssumeRolePolicyDocument: {
      Version: '2012-10-17',
      Statement: [{ Effect: 'Allow', Principal: { Service: 'lambda.amazonaws.com' }, Action: 'sts:AssumeRole' }],
    },
    Policies: [{
      PolicyName: 'ReadCatalogAndWriteOperationalLogs',
      PolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          { Effect: 'Allow', Action: 'dynamodb:Scan', Resource: attr('Catalog', 'Arn') },
          { Effect: 'Allow', Action: ['logs:CreateLogStream', 'logs:PutLogEvents'], Resource: attr('LogGroup', 'Arn') },
        ],
      },
    }],
  }),
  ApiFunction: resource('AWS::Lambda::Function', {
    FunctionName: sub('${AWS::StackName}-api'),
    Runtime: 'nodejs24.x',
    Architectures: ['arm64'],
    Handler: 'index.handler',
    Role: attr('ExecutionRole', 'Arn'),
    MemorySize: 128,
    Timeout: 6,
    Code: { ZipFile: lambda.text },
    Environment: { Variables: { SCHEME_TABLE: ref('Catalog') } },
  }),
  HttpApi: resource('AWS::ApiGatewayV2::Api', {
    Name: ref('AWS::StackName'),
    ProtocolType: 'HTTP',
    CorsConfiguration: {
      AllowHeaders: ['content-type'],
      AllowMethods: ['GET', 'POST', 'OPTIONS'],
      AllowOrigins: [sub(`https://${branch}.\${Hosting.DefaultDomain}`), 'http://localhost:5173', 'http://127.0.0.1:5173'],
      MaxAge: 600,
    },
  }),
  ApiStage: resource('AWS::ApiGatewayV2::Stage', {
    ApiId: ref('HttpApi'),
    StageName: '$default',
    AutoDeploy: true,
    DefaultRouteSettings: { ThrottlingBurstLimit: 12, ThrottlingRateLimit: 5 },
    RouteSettings: { 'POST /match': { ThrottlingBurstLimit: 8, ThrottlingRateLimit: 3 } },
  }, { DependsOn: ['CatalogRoute', 'MatchRoute', 'HealthRoute'] }),
  Integration: resource('AWS::ApiGatewayV2::Integration', {
    ApiId: ref('HttpApi'),
    IntegrationType: 'AWS_PROXY',
    IntegrationUri: attr('ApiFunction', 'Arn'),
    PayloadFormatVersion: '2.0',
    TimeoutInMillis: 8000,
  }),
  ApiInvoke: resource('AWS::Lambda::Permission', {
    Action: 'lambda:InvokeFunction',
    FunctionName: ref('ApiFunction'),
    Principal: 'apigateway.amazonaws.com',
    SourceArn: sub('arn:${AWS::Partition}:execute-api:${AWS::Region}:${AWS::AccountId}:${HttpApi}/*'),
  }),
}

for (const [id, route] of [['CatalogRoute', 'GET /schemes'], ['MatchRoute', 'POST /match'], ['HealthRoute', 'GET /health']]) {
  resources[id] = resource('AWS::ApiGatewayV2::Route', {
    ApiId: ref('HttpApi'),
    RouteKey: route,
    Target: sub('integrations/${Integration}'),
  })
}

const outputs = {
  ApiUrl: { Value: attr('HttpApi', 'ApiEndpoint') },
  CatalogTable: { Value: ref('Catalog') },
  AmplifyAppId: { Value: attr('Hosting', 'AppId') },
  SiteUrl: { Value: sub(`https://${branch}.\${Hosting.DefaultDomain}`) },
}

await mkdir('.aws-sam', { recursive: true })
await writeFile('.aws-sam/haqcheck.template.json', JSON.stringify({
  AWSTemplateFormatVersion: '2010-09-09',
  Description: 'HaqCheck public student scheme guide',
  Resources: resources,
  Outputs: outputs,
}, null, 2))
console.log('Wrote .aws-sam/haqcheck.template.json')
