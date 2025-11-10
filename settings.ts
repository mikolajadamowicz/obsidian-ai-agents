import { App, PluginSettingTab, Setting, Notice } from 'obsidian';
import type MyPlugin from './main';
import { AIAgentSettings } from './types';

export class AIAgentSettingTab extends PluginSettingTab {
	plugin: MyPlugin;

	constructor(app: App, plugin: MyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		// Header
		containerEl.createEl('h2', { text: 'AI Chat Settings' });
		containerEl.createEl('p', {
			text: 'Configure your Gemini API settings to start chatting with AI.',
			cls: 'setting-item-description'
		});

		// Gemini API Configuration Section
		containerEl.createEl('h3', { text: 'Gemini API Configuration' });

		new Setting(containerEl)
			.setName('API Key')
			.setDesc('Your Google Gemini API key. Get it from https://ai.google.dev/')
			.addText(text =>
				text
					.setPlaceholder('Enter your API key')
					.setValue(this.plugin.settings.geminiApiKey)
					.onChange(async (value) => {
						this.plugin.settings.geminiApiKey = value;
						await this.plugin.saveSettings();
						// Update the Gemini client with new API key
						if (this.plugin.geminiClient) {
							this.plugin.geminiClient.updateApiKey(value);
						}
					})
			)
			.addButton(button =>
				button
					.setButtonText('Test Connection')
					.onClick(async () => {
						if (!this.plugin.settings.geminiApiKey) {
							new Notice('Please enter an API key first');
							return;
						}

						button.setButtonText('Testing...');
						button.setDisabled(true);

						try {
							const isConnected = await this.plugin.geminiClient.testConnection();
							if (isConnected) {
								new Notice('✅ Connection successful!');
							} else {
								new Notice('❌ Connection failed. Check your API key.');
							}
						} catch (error) {
							new Notice('❌ Connection failed. Check your API key.');
						} finally {
							button.setButtonText('Test Connection');
							button.setDisabled(false);
						}
					})
			);

		new Setting(containerEl)
			.setName('Model')
			.setDesc('Which Gemini model to use')
			.addDropdown(dropdown =>
				dropdown
					.addOption('gemini-2.0-flash-exp', 'Gemini 2.0 Flash (Experimental)')
					.addOption('gemini-1.5-pro', 'Gemini 1.5 Pro')
					.addOption('gemini-1.5-flash', 'Gemini 1.5 Flash')
					.addOption('gemini-pro', 'Gemini Pro')
					.setValue(this.plugin.settings.geminiModel)
					.onChange(async (value) => {
						this.plugin.settings.geminiModel = value;
						await this.plugin.saveSettings();
						// Update the Gemini client with new model
						if (this.plugin.geminiClient) {
							this.plugin.geminiClient.updateModel(value);
						}
					})
			);

		// Chat Behavior Section
		containerEl.createEl('h3', { text: 'Chat Behavior' });

		new Setting(containerEl)
			.setName('Temperature')
			.setDesc('Controls randomness: 0 = focused and deterministic, 1 = creative and varied')
			.addSlider(slider =>
				slider
					.setLimits(0, 1, 0.1)
					.setValue(this.plugin.settings.temperature)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.temperature = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('Max Tokens')
			.setDesc('Maximum length of AI responses (higher = longer responses)')
			.addSlider(slider =>
				slider
					.setLimits(512, 8192, 256)
					.setValue(this.plugin.settings.maxTokens)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.maxTokens = value;
						await this.plugin.saveSettings();
					})
			);

		// Storage Section
		containerEl.createEl('h3', { text: 'Storage & History' });

		new Setting(containerEl)
			.setName('Persist Conversations')
			.setDesc('Save chat conversations (currently only in-memory, will be saved to disk in future)')
			.addToggle(toggle =>
				toggle
					.setValue(this.plugin.settings.persistConversations)
					.onChange(async (value) => {
						this.plugin.settings.persistConversations = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName('Max Conversation History')
			.setDesc('Number of conversations to keep')
			.addText(text =>
				text
					.setPlaceholder('50')
					.setValue(String(this.plugin.settings.maxConversationHistory))
					.onChange(async (value) => {
						const num = parseInt(value) || 50;
						this.plugin.settings.maxConversationHistory = num;
						await this.plugin.saveSettings();
					})
			);

		// Help Section
		containerEl.createEl('h3', { text: 'Getting Started' });

		const helpDiv = containerEl.createDiv();
		helpDiv.createEl('p', { text: '1. Get your free API key from ' });
		helpDiv.createEl('a', {
			text: 'Google AI Studio',
			href: 'https://ai.google.dev/',
		});
		helpDiv.createEl('p', { text: '2. Enter your API key above and test the connection' });
		helpDiv.createEl('p', { text: '3. Use the command palette (Ctrl/Cmd+P) and search for "Open AI Chat"' });
		helpDiv.createEl('p', { text: '4. Or click the sparkles icon in the left ribbon' });
	}
}
