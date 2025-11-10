import { Plugin, Notice } from 'obsidian';
import { AIAgentSettings, DEFAULT_SETTINGS } from './types';
import { AIAgentSettingTab } from './settings';
import { GeminiClient } from './gemini-client';
import { ChatService } from './chat-service';
import { ChatModal } from './chat-modal';

export default class MyPlugin extends Plugin {
	settings: AIAgentSettings;
	geminiClient: GeminiClient;
	chatService: ChatService;

	async onload() {
		console.log('Loading AI Chat Plugin');

		// Load settings
		await this.loadSettings();

		// Initialize Gemini client (even without API key for now)
		try {
			this.geminiClient = new GeminiClient({
				apiKey: this.settings.geminiApiKey || 'dummy-key-will-be-replaced',
				model: this.settings.geminiModel
			});
		} catch (error) {
			console.error('Failed to initialize Gemini client:', error);
			this.geminiClient = null as any;
		}

		// Initialize chat service
		if (this.geminiClient) {
			this.chatService = new ChatService(this.geminiClient);
		}

		// Add ribbon icon
		this.addRibbonIcon('sparkles', 'Open AI Chat', () => {
			this.openChatModal();
		});

		// Add command to open chat
		this.addCommand({
			id: 'open-ai-chat',
			name: 'Open AI Chat',
			callback: () => {
				this.openChatModal();
			}
		});

		// Add command to clear conversation
		this.addCommand({
			id: 'clear-ai-chat',
			name: 'Clear Chat History',
			callback: () => {
				if (this.chatService) {
					this.chatService.clearConversation();
					new Notice('Chat history cleared');
				}
			}
		});

		// Add settings tab
		this.addSettingTab(new AIAgentSettingTab(this.app, this));

		// Show welcome notice if API key is not set
		if (!this.settings.geminiApiKey) {
			new Notice('Welcome to AI Chat! Please configure your Gemini API key in settings to get started.');
		}
	}

	onunload() {
		console.log('Unloading AI Chat Plugin');
	}

	openChatModal() {
		// Check if API key is configured
		if (!this.settings.geminiApiKey) {
			new Notice('Please configure your Gemini API key in settings first');
			return;
		}

		// Ensure services are initialized
		if (!this.geminiClient || !this.chatService) {
			this.geminiClient = new GeminiClient({
				apiKey: this.settings.geminiApiKey,
				model: this.settings.geminiModel
			});
			this.chatService = new ChatService(this.geminiClient);
		}

		// Open chat modal
		new ChatModal(
			this.app,
			this.chatService,
			this.settings.temperature,
			this.settings.maxTokens
		).open();
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
