import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://api.voicefinder.io/v1';

// Response headers worth surfacing next to the audio (see https://voicefinder.io/openapi.json)
const TTS_HEADERS = [
	'x-output-format',
	'x-language',
	'x-model-id',
	'x-watermarked',
	'x-c2pa-signed',
	'x-language-warning',
	'x-speed-warning',
	'x-direction-warning',
	'x-emotion-intensity',
	'x-emotion-intensity-fallback',
	'x-ignored-parameters',
];

export class Voicefinder implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Voicefinder',
		name: 'voicefinder',
		icon: { light: 'file:voicefinder.svg', dark: 'file:voicefinder.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Realistic AI text to speech with Voicefinder (Voyager 1)',
		defaults: { name: 'Voicefinder' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'voicefinderApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Account',
						value: 'getAccount',
						action: 'Get the account plan and remaining characters',
						description: 'Get the plan and the characters left in the account',
					},
					{
						name: 'Get Voice',
						value: 'getVoice',
						action: 'Get a voice',
						description: 'Get one voice of the catalog, with its styles and languages',
					},
					{
						name: 'List Voices',
						value: 'listVoices',
						action: 'List voices',
						description: 'List the voices of the catalog',
					},
					{
						name: 'Text to Speech',
						value: 'textToSpeech',
						action: 'Convert text to speech',
						description: 'Generate an audio file from text with a Voicefinder voice',
					},
				],
				default: 'textToSpeech',
			},

			// ----- Text to Speech / Get Voice
			{
				displayName: 'Voice Name or ID',
				name: 'voiceId',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getVoices' },
				required: true,
				default: '',
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				displayOptions: { show: { operation: ['textToSpeech', 'getVoice'] } },
			},
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				description:
					'Text to synthesize, up to 10,000 characters (tags and spaces included). Supports performance tags like [cheerful], pauses like [pause:0.5] and sound effects like [doorbell].',
				displayOptions: { show: { operation: ['textToSpeech'] } },
			},
			{
				displayName: 'Output Format',
				name: 'outputFormat',
				type: 'options',
				options: [
					{ name: 'MP3', value: 'mp3' },
					{ name: 'WAV', value: 'wav' },
				],
				default: 'mp3',
				description: 'Format of the returned audio. Both carry the embedded AI-content marking.',
				displayOptions: { show: { operation: ['textToSpeech'] } },
			},
			{
				displayName: 'Put Output File in Field',
				name: 'binaryPropertyName',
				type: 'string',
				default: 'data',
				hint: 'The name of the output binary field to put the audio in',
				displayOptions: { show: { operation: ['textToSpeech'] } },
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { operation: ['textToSpeech'] } },
				options: [
					{
						displayName: 'Direction',
						name: 'direction',
						type: 'string',
						default: '',
						placeholder: 'Customer service, warm and unhurried',
						description:
							'Natural-language direction for the whole read, turned into expressive tags. It is not read aloud nor charged. Max 500 characters, no square brackets.',
					},
					{
						displayName: 'Emotion Intensity',
						name: 'emotionIntensity',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 6, numberPrecision: 1 },
						default: 1,
						description:
							'How strongly the emotion tags in the text come through: 1 natural, 3 marked, 4.5 very marked, 6 maximum',
					},
					{
						displayName: 'Language',
						name: 'language',
						type: 'options',
						options: [
							{ name: 'Afrikaans', value: 'af' },
							{ name: 'Arabic', value: 'ar' },
							{ name: 'Assamese', value: 'as' },
							{ name: 'Azerbaijani', value: 'az' },
							{ name: 'Basque', value: 'eu' },
							{ name: 'Bengali', value: 'bn' },
							{ name: 'Bulgarian', value: 'bg' },
							{ name: 'Burmese', value: 'my' },
							{ name: 'Cantonese', value: 'yue' },
							{ name: 'Catalan', value: 'ca' },
							{ name: 'Chinese', value: 'zh' },
							{ name: 'Croatian', value: 'hr' },
							{ name: 'Czech', value: 'cs' },
							{ name: 'Danish', value: 'da' },
							{ name: 'Dutch', value: 'nl' },
							{ name: 'English', value: 'en' },
							{ name: 'Estonian', value: 'et' },
							{ name: 'Filipino', value: 'fil' },
							{ name: 'Finnish', value: 'fi' },
							{ name: 'French', value: 'fr' },
							{ name: 'Galician', value: 'gl' },
							{ name: 'Georgian', value: 'ka' },
							{ name: 'German', value: 'de' },
							{ name: 'Greek', value: 'el' },
							{ name: 'Gujarati', value: 'gu' },
							{ name: 'Hausa', value: 'ha' },
							{ name: 'Hebrew', value: 'he' },
							{ name: 'Hindi', value: 'hi' },
							{ name: 'Hungarian', value: 'hu' },
							{ name: 'Igbo', value: 'ig' },
							{ name: 'Indonesian', value: 'id' },
							{ name: 'Italian', value: 'it' },
							{ name: 'Japanese', value: 'ja' },
							{ name: 'Javanese', value: 'jv' },
							{ name: 'Kannada', value: 'kn' },
							{ name: 'Kazakh', value: 'kk' },
							{ name: 'Khmer', value: 'km' },
							{ name: 'Korean', value: 'ko' },
							{ name: 'Latvian', value: 'lv' },
							{ name: 'Lithuanian', value: 'lt' },
							{ name: 'Malay', value: 'ms' },
							{ name: 'Malayalam', value: 'ml' },
							{ name: 'Maltese', value: 'mt' },
							{ name: 'Marathi', value: 'mr' },
							{ name: 'Nepali', value: 'ne' },
							{ name: 'Norwegian', value: 'no' },
							{ name: 'Odia', value: 'or' },
							{ name: 'Persian', value: 'fa' },
							{ name: 'Polish', value: 'pl' },
							{ name: 'Portuguese', value: 'pt' },
							{ name: 'Punjabi', value: 'pa' },
							{ name: 'Romanian', value: 'ro' },
							{ name: 'Russian', value: 'ru' },
							{ name: 'Slovak', value: 'sk' },
							{ name: 'Slovenian', value: 'sl' },
							{ name: 'Spanish', value: 'es' },
							{ name: 'Swahili', value: 'sw' },
							{ name: 'Swedish', value: 'sv' },
							{ name: 'Tamil', value: 'ta' },
							{ name: 'Telugu', value: 'te' },
							{ name: 'Thai', value: 'th' },
							{ name: 'Turkish', value: 'tr' },
							{ name: 'Twi', value: 'tw' },
							{ name: 'Ukrainian', value: 'uk' },
							{ name: 'Urdu', value: 'ur' },
							{ name: 'Uzbek', value: 'uz' },
							{ name: 'Vietnamese', value: 'vi' },
							{ name: 'Yoruba', value: 'yo' },
						],
						default: 'en',
						description:
							'Language of the text. When not set it is detected from the text; set it whenever you know it.',
					},
					{
						displayName: 'Quality',
						name: 'inferenceSteps',
						type: 'options',
						options: [
							{ name: 'Standard (24 Steps)', value: 24 },
							{ name: 'Maximum (32 Steps, a Little Slower)', value: 32 },
						],
						default: 24,
					},
					{
						displayName: 'Seed',
						name: 'seed',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 2147483647 },
						default: 0,
						description:
							'Send it only to repeat a previous take: same text, voice, style, parameters and seed give the same take',
					},
					{
						displayName: 'Speed',
						name: 'speed',
						type: 'number',
						typeOptions: { minValue: 0.85, maxValue: 1.25, numberPrecision: 2 },
						default: 1,
						description:
							'Reading speed between 0.85 and 1.25. For the cleanest diction stay at or below 1.15.',
					},
					{
						displayName: 'Style ID',
						name: 'styleId',
						type: 'string',
						default: '',
						description:
							'A style_id of this voice (see the Get Voice operation). When empty the base recording is used.',
					},
					{
						displayName: 'Trailing Silence (Seconds)',
						name: 'tailPadS',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 3, numberPrecision: 1 },
						default: 0.4,
					},
				],
			},

			// ----- List Voices: GET /voices
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				default: false,
				description: 'Whether to return all results or only up to a given limit',
				displayOptions: { show: { operation: ['listVoices'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: { show: { operation: ['listVoices'], returnAll: [false] } },
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { operation: ['listVoices'] } },
				options: [
					{
						displayName: 'Age',
						name: 'age',
						type: 'options',
						options: [
							{ name: 'Child', value: 'child' },
							{ name: 'Middle Aged', value: 'middle_aged' },
							{ name: 'Old', value: 'old' },
							{ name: 'Young', value: 'young' },
						],
						default: 'young',
					},
					{
						displayName: 'Gender',
						name: 'gender',
						type: 'options',
						options: [
							{ name: 'Female', value: 'female' },
							{ name: 'Male', value: 'male' },
							{ name: 'Neutral', value: 'neutral' },
						],
						default: 'female',
					},
					{
						displayName: 'Language',
						name: 'language',
						type: 'string',
						default: '',
						placeholder: 'es',
						description:
							'Main language of the voice: a two-letter code ("es" returns every variant), a tag like "de-DE" or an exact value like "English (British)"',
					},
					{
						displayName: 'Search',
						name: 'search',
						type: 'string',
						default: '',
						description: 'Partial, case-insensitive match on the voice name',
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getVoices(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const options: INodePropertyOptions[] = [];
				let token: string | undefined;
				// The catalog is sorted by name; next_page_token is the name of the last voice
				for (let page = 0; page < 30; page++) {
					const res = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'voicefinderApi',
						{
							method: 'GET',
							url: `${BASE_URL}/voices`,
							qs: { page_size: 100, ...(token ? { next_page_token: token } : {}) },
							json: true,
						},
					)) as IDataObject;
					for (const v of (res.voices as IDataObject[]) ?? []) {
						options.push({
							name: v.language
								? `${v.name as string} (${v.language as string})`
								: (v.name as string),
							value: v.voice_id as string,
						});
					}
					if (!res.has_more || !res.next_page_token) break;
					token = res.next_page_token as string;
				}
				return options;
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const out: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;

				if (operation === 'textToSpeech') {
					const voiceId = this.getNodeParameter('voiceId', i) as string;
					const text = this.getNodeParameter('text', i) as string;
					const outputFormat = this.getNodeParameter('outputFormat', i) as string;
					const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;
					const options = this.getNodeParameter('options', i, {}) as IDataObject;

					if (!text.trim()) {
						throw new NodeOperationError(this.getNode(), 'The text cannot be empty', {
							itemIndex: i,
						});
					}

					const body: IDataObject = { text, output_format: outputFormat, model_id: 'voyager-1' };
					if (options.language) body.language = options.language;
					if (options.speed !== undefined) body.voice_settings = { speed: options.speed };
					if (options.direction) body.direction = options.direction;
					if (options.styleId) body.style_id = options.styleId;
					if (options.seed !== undefined) body.seed = options.seed;
					if (options.emotionIntensity !== undefined)
						body.emotion_intensity = options.emotionIntensity;
					if (options.inferenceSteps !== undefined) body.inference_steps = options.inferenceSteps;
					if (options.tailPadS !== undefined) body.tail_pad_s = options.tailPadS;

					const request: IHttpRequestOptions = {
						method: 'POST',
						url: `${BASE_URL}/text-to-speech/${encodeURIComponent(voiceId)}`,
						body,
						json: true,
						encoding: 'arraybuffer',
						returnFullResponse: true,
					};
					const res = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'voicefinderApi',
						request,
					)) as { body: ArrayBuffer; headers: Record<string, string> };

					// If the MP3 conversion fails the API delivers WAV: trust Content-Type
					const contentType =
						res.headers['content-type'] ?? (outputFormat === 'mp3' ? 'audio/mpeg' : 'audio/wav');
					const ext = contentType.includes('mpeg') ? 'mp3' : 'wav';
					const binary = await this.helpers.prepareBinaryData(
						Buffer.from(res.body),
						`voicefinder-${voiceId}.${ext}`,
						contentType,
					);
					const headers: IDataObject = {};
					for (const h of TTS_HEADERS) {
						if (res.headers[h] !== undefined) headers[h] = res.headers[h];
					}
					out.push({
						json: {
							voice_id: voiceId,
							// x-request-id is the generation_id used by GET /history/{generation_id}
							generation_id: res.headers['x-request-id'] ?? null,
							content_type: contentType,
							headers,
						},
						binary: { [binaryPropertyName]: binary },
						pairedItem: { item: i },
					});
				} else if (operation === 'getVoice') {
					const voiceId = this.getNodeParameter('voiceId', i) as string;
					const res = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'voicefinderApi',
						{
							method: 'GET',
							url: `${BASE_URL}/voices/${encodeURIComponent(voiceId)}`,
							json: true,
						},
					)) as IDataObject;
					out.push({ json: res, pairedItem: { item: i } });
				} else if (operation === 'listVoices') {
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					const limit = returnAll ? Infinity : (this.getNodeParameter('limit', i) as number);
					const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
					let token: string | undefined;
					let count = 0;
					do {
						const res = (await this.helpers.httpRequestWithAuthentication.call(
							this,
							'voicefinderApi',
							{
								method: 'GET',
								url: `${BASE_URL}/voices`,
								qs: {
									...filters,
									page_size: Math.min(100, limit - count),
									...(token ? { next_page_token: token } : {}),
								},
								json: true,
							},
						)) as IDataObject;
						for (const v of (res.voices as IDataObject[]) ?? []) {
							if (count >= limit) break;
							out.push({ json: v, pairedItem: { item: i } });
							count++;
						}
						token = res.has_more ? (res.next_page_token as string | undefined) : undefined;
					} while (token && count < limit);
				} else if (operation === 'getAccount') {
					// GET /user: account, subscription and credits.characters_remaining
					const res = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'voicefinderApi',
						{
							method: 'GET',
							url: `${BASE_URL}/user`,
							json: true,
						},
					)) as IDataObject;
					const credits = (res.credits as IDataObject) ?? {};
					out.push({
						json: {
							characters_remaining: credits.characters_remaining ?? 0,
							characters_reset_at: credits.characters_reset_at ?? null,
							subscription: res.subscription ?? null,
						},
						pairedItem: { item: i },
					});
				} else {
					throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`, {
						itemIndex: i,
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [out];
	}
}
