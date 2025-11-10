import { GeminiClient } from './gemini-client';
import { ChatMessage, ChatConversation } from './types';

export class ChatService {
	private geminiClient: GeminiClient;
	private conversation: ChatConversation;

	constructor(geminiClient: GeminiClient) {
		this.geminiClient = geminiClient;
		this.conversation = this.createNewConversation();
	}

	private createNewConversation(): ChatConversation {
		return {
			id: this.generateId(),
			messages: [],
			createdAt: Date.now(),
			updatedAt: Date.now()
		};
	}

	private generateId(): string {
		return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	}

	async sendMessage(
		userMessage: string,
		temperature?: number,
		maxTokens?: number
	): Promise<string> {
		// Add user message to history
		const chatMessage: ChatMessage = {
			role: 'user',
			content: userMessage,
			timestamp: Date.now()
		};

		this.conversation.messages.push(chatMessage);
		this.conversation.updatedAt = Date.now();

		try {
			// Call Gemini API
			const response = await this.geminiClient.generateContent({
				messages: this.conversation.messages,
				temperature: temperature,
				maxTokens: maxTokens
			});

			// Add assistant response to history
			const assistantMessage: ChatMessage = {
				role: 'assistant',
				content: response,
				timestamp: Date.now()
			};

			this.conversation.messages.push(assistantMessage);
			this.conversation.updatedAt = Date.now();

			return response;
		} catch (error) {
			// Remove user message if API call failed
			this.conversation.messages.pop();
			throw error;
		}
	}

	getConversationHistory(): ChatMessage[] {
		return this.conversation.messages;
	}

	clearConversation(): void {
		this.conversation = this.createNewConversation();
	}

	updateGeminiClient(client: GeminiClient): void {
		this.geminiClient = client;
	}
}
