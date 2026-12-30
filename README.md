# Plane Node SDK

The official TypeScript/JavaScript SDK for the [Plane](https://plane.so) API. It works with Plane Cloud and
self-hosted instances, and every request and response is typed.

## Installation

Requires Node.js 20 or later.

```bash
npm install @makeplane/plane-node-sdk
```

## Setup

1. Create an API key in Plane under **Profile Settings → Personal Access Tokens**. The
   [authentication guide](https://developers.plane.so/api-reference/v2/authentication#api-key) has the steps.
2. Keep the key out of your code:

   ```bash
   export PLANE_API_KEY="your-api-key"
   ```

3. Create a client and make a call. Your workspace slug is the first path segment of your Plane URL
   (`https://app.plane.so/<workspace-slug>/`).

   ```ts
   import { PlaneClient } from "@makeplane/plane-node-sdk";

   const client = new PlaneClient({ apiKey: process.env.PLANE_API_KEY });

   const projects = await client.projects.list("my-workspace");
   console.log(projects.results.map((project) => project.name));

   const created = await client.projects.create("my-workspace", { name: "My Project" });
   console.log(created.id);
   ```

### Self-hosted instances and OAuth

`baseUrl` defaults to `https://api.plane.so`. For a self-hosted instance, pass its origin. An OAuth app passes
`accessToken` instead of `apiKey`.

```ts
import { PlaneClient } from "@makeplane/plane-node-sdk";

const client = new PlaneClient({
  baseUrl: "https://plane.example.com",
  accessToken: process.env.PLANE_ACCESS_TOKEN,
});

const me = await client.users.me();
console.log(me.email);
```

### API v2

The v2 API is on the same client, as `client.v2`. Path ids come first, in URL order.

```ts
const states = await client.v2.workspaces.projects.states.list("my-workspace", "ENG");
console.log(states.data.map((state) => state.name));
```

## Documentation

The full documentation is on [developers.plane.so](https://developers.plane.so/dev-tools/node-sdk).

| Guide                                                                               | What it covers                                                       |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [Getting started](https://developers.plane.so/dev-tools/node-sdk)                   | Installation and a first request                                     |
| [API v1](https://developers.plane.so/dev-tools/node-sdk/api-v1)                     | The resources on the client, such as projects, work items and cycles |
| [Authentication](https://developers.plane.so/dev-tools/node-sdk/authentication)     | API keys, OAuth tokens, self-hosted base URLs, and request logging   |
| [API v2](https://developers.plane.so/dev-tools/node-sdk/api-v2)                     | Loaded rows, field projection, pagination, bulk writes, lookups      |
| [Errors](https://developers.plane.so/dev-tools/node-sdk/errors)                     | The error classes and when each one is raised                        |
| [REST API reference](https://developers.plane.so/api-reference/v2/introduction)     | Every endpoint the SDK calls                                         |
| [Build a Plane app](https://developers.plane.so/dev-tools/build-plane-app/overview) | OAuth apps, webhooks, and agents                                     |

The API v2 guide is also in this repository as [docs/v2.md](docs/v2.md), where every sample is compiled against
the source.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, tests, and how to open a pull request.

## License

MIT
