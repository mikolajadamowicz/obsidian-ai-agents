// Type definitions for AI Chat Plugin

export interface ChatMessage {
	role: 'user' | 'assistant' | 'system';
	content: string;
	timestamp: number;
}

export interface ChatConversation {
	id: string;
	messages: ChatMessage[];
	createdAt: number;
	updatedAt: number;
}

export interface AIAgentSettings {
	// Gemini API Configuration
	geminiApiKey: string;
	geminiModel: string;

	// Chat Behavior
	temperature: number;
	maxTokens: number;

	// UI Configuration
	theme: 'light' | 'dark' | 'auto';

	// Storage
	persistConversations: boolean;
	maxConversationHistory: number;
}

export const DEFAULT_SETTINGS: AIAgentSettings = {
	geminiApiKey: '',
	geminiModel: 'gemini-2.0-flash-exp',
	temperature: 0.7,
	maxTokens: 2048,
	theme: 'auto',
	persistConversations: true,
	maxConversationHistory: 50
};

export interface GeminiConfig {
	apiKey: string;
	model?: string;
}

export interface GenerateRequest {
	messages: ChatMessage[];
	temperature?: number;
	maxTokens?: number;
}
