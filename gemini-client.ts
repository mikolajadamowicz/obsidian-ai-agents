import { Notice } from 'obsidian';
import { GeminiConfig, GenerateRequest, ChatMessage } from './types';

export class GeminiClient {
	private apiKey: string;
	private model: string = 'gemini-2.0-flash-exp';
	private baseUrl: string = 'https://generativelanguage.googleapis.com/v1beta/models';

	constructor(config: GeminiConfig) {
		if (!config.apiKey) {
			throw new Error('Gemini API key is required');
		}
		this.apiKey = config.apiKey;
		if (config.model) this.model = config.model;
	}

	async generateContent(request: GenerateRequest): Promise<string> {
		try {
			// Format messages for Gemini API
			const contents = this.formatMessagesForAPI(request.messages);

			const response = await fetch(
				`${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						contents: contents,
						generationConfig: {
							temperature: request.temperature || 0.7,
							maxOutputTokens: request.maxTokens || 2048,
						}
					})
				}
			);

			if (!response.ok) {
				const errorText = await response.text();
				let errorMessage = 'Failed to get response from Gemini';

				try {
					const error = JSON.parse(errorText);
					errorMessage = error.error?.message || errorMessage;
				} catch {
					errorMessage = errorText || errorMessage;
				}

				throw new Error(errorMessage);
			}

			const data = await response.json();

			// Extract text from response
			const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
			if (!text) {
				throw new Error('No content in Gemini response');
			}

			return text;
		} catch (error) {
			console.error('Gemini API call failed:', error);
			if (error instanceof Error) {
				new Notice(`AI Error: ${error.message}`);
			} else {
				new Notice('Failed to communicate with AI');
			}
			throw error;
		}
	}

	private formatMessagesForAPI(messages: ChatMessage[]) {
		return messages
			.filter(m => m.role !== 'system')
			.map(msg => ({
				role: msg.role === 'user' ? 'user' : 'model',
				parts: [{
					text: msg.content
				}]
			}));
	}

	async testConnection(): Promise<boolean> {
		try {
			const response = await this.generateContent({
				messages: [{
					role: 'user',
					content: 'Hello',
					timestamp: Date.now()
				}]
			});
			return !!response;
		} catch {
			return false;
		}
	}

	updateApiKey(apiKey: string) {
		this.apiKey = apiKey;
	}

	updateModel(model: string) {
		this.model = model;
	}
}
