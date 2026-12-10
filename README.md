# n8n-nodes-voicefinder

This is an n8n community node. It lets you use [Voicefinder](https://voicefinder.io) in your n8n workflows.

Voicefinder is a realistic AI text-to-speech platform built on the Voyager 1 model: 800+ voices, 68 languages, emotion tags, natural-language direction, sound effects, and audio with embedded AI-content marking (watermark and C2PA Content Credentials).

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation) · [Operations](#operations) · [Credentials](#credentials) · [Usage](#usage) · [Compatibility](#compatibility) · [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and install `n8n-nodes-voicefinder`.

In a self-hosted n8n: **Settings → Community Nodes → Install**, then enter `n8n-nodes-voicefinder`.

## Operations

| Operation | API endpoint | What it does |
| --- | --- | --- |
| **Text to Speech** | `POST /v1/text-to-speech/{voice_id}` | Turns text (up to 10,000 characters) into an MP3 or WAV file, returned as binary data. Options: language, speed (0.85–1.25), natural-language direction, emotion intensity, style, quality, seed and trailing silence. |
| **List Voices** | `GET /v1/voices` | Lists the voice catalog, with pagination and filters for name, language, gender and age. |
| **Get Voice** | `GET /v1/voices/{voice_id}` | Returns one voice with its styles, languages and preview. |
| **Get Account** | `GET /v1/user` | Returns the remaining characters, the reset date and the active plan. |

The Text to Speech output item contains the audio in the binary field you choose (default `data`) and, in JSON, the `generation_id` (usable with `GET /v1/history/{generation_id}`), the content type and the informative response headers (delivered format, language, warnings).

The node can also be used as a tool by n8n AI agents.

## Credentials

1. Sign in at [voicefinder.io](https://voicefinder.io) and create an API key (it starts with `vf_`) in the [developer portal](https://voicefinder.io/en/developers).
2. In n8n, create a **Voicefinder API** credential and paste the key.

The node sends the key in the `x-api-key` header to `https://api.voicefinder.io/v1`. The credential test calls `GET /v1/user`, which does not spend characters.

## Usage

- Pick the voice from the list or pass a `voice_id` with an expression (for example from a previous **List Voices** step).
- Write performance tags at the start of a sentence, such as `[cheerful]`, `[whispers]` or `[sad]`, and pauses such as `[pause:0.5]`. Tags are not charged as text.
- Set **Language** whenever you know it: it picks the voice's recording in that language and the right pronunciation.
- Send the result to any node that accepts binary data: Google Drive, S3, Telegram, Slack, email, and so on.

Generations spend characters from your Voicefinder plan. Listing voices and reading the account do not.

## Compatibility

Built with [`@n8n/node-cli`](https://www.npmjs.com/package/@n8n/node-cli). Requires n8n 1.x or later. No runtime dependencies.

## Resources

- [Voicefinder API documentation](https://voicefinder.io/en/developers/docs)
- [OpenAPI specification](https://voicefinder.io/openapi.json)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
