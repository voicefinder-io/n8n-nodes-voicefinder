import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class VoicefinderApi implements ICredentialType {
	name = 'voicefinderApi';

	displayName = 'Voicefinder API';

	documentationUrl = 'https://voicefinder.io/en/developers/docs';

	icon: Icon = {
		light: 'file:../nodes/Voicefinder/voicefinder.svg',
		dark: 'file:../nodes/Voicefinder/voicefinder.dark.svg',
	};

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Your Voicefinder API key (starts with vf_). Create it at https://voicefinder.io/en/developers.',
		},
	];

	// x-api-key: vf_… (also accepted: Authorization: Bearer vf_…)
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	// GET /v1/user answers 200 with a valid key and 401 otherwise
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.voicefinder.io/v1',
			url: '/user',
			method: 'GET',
		},
	};
}
