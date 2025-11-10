import { App, Modal, setIcon } from 'obsidian';
import { ChatService } from './chat-service';
import { ChatMessage } from './types';

export class ChatModal extends Modal {
	private chatService: ChatService;
	private messagesContainer: HTMLElement;
	private inputEl: HTMLTextAreaElement;
	private sendButton: HTMLElement;
	private temperature: number;
	private maxTokens: number;
	private isProcessing: boolean = false;

	constructor(
		app: App,
		chatService: ChatService,
		temperature: number = 0.7,
		maxTokens: number = 2048
	) {
		super(app);
		this.chatService = chatService;
		this.temperature = temperature;
		this.maxTokens = maxTokens;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.addClass('ai-chat-modal');

		// Header
		const header = contentEl.createDiv('chat-header');

		const titleContainer = header.createDiv('chat-header-title');
		const iconSpan = titleContainer.createSpan('chat-header-icon');
		setIcon(iconSpan, 'sparkles');
		titleContainer.createSpan({ text: 'AI Chat', cls: 'chat-header-text' });

		const headerActions = header.createDiv('chat-header-actions');

		// Clear conversation button
		const clearBtn = headerActions.createDiv('chat-action-button');
		clearBtn.setAttribute('aria-label', 'Clear conversation');
		setIcon(clearBtn, 'trash-2');
		clearBtn.addEventListener('click', () => {
			this.clearConversation();
		});

		// Messages container
		this.messagesContainer = contentEl.createDiv('chat-messages-container');

		// Load existing messages
		this.loadMessages();

		// Input area
		const inputArea = contentEl.createDiv('chat-input-area');

		const inputWrapper = inputArea.createDiv('chat-input-wrapper');

		this.inputEl = inputWrapper.createEl('textarea', {
			cls: 'chat-input',
			attr: {
				placeholder: 'Ask me anything...',
				rows: '1'
			}
		});

		// Auto-resize textarea
		this.inputEl.addEventListener('input', () => {
			this.autoResizeTextarea();
		});

		// Send on Enter, new line on Shift+Enter
		this.inputEl.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' && !e.shiftKey) {
				e.preventDefault();
				this.sendMessage();
			}
		});

		// Send button
		this.sendButton = inputWrapper.createDiv('chat-send-button');
		setIcon(this.sendButton, 'send');
		this.sendButton.addEventListener('click', () => {
			this.sendMessage();
		});

		// Focus input
		this.inputEl.focus();
	}

	private autoResizeTextarea() {
		this.inputEl.style.height = 'auto';
		this.inputEl.style.height = Math.min(this.inputEl.scrollHeight, 200) + 'px';
	}

	private loadMessages() {
		const messages = this.chatService.getConversationHistory();
		messages.forEach(msg => {
			this.renderMessage(msg);
		});
		this.scrollToBottom();
	}

	private async sendMessage() {
		const text = this.inputEl.value.trim();
		if (!text || this.isProcessing) return;

		// Clear input
		this.inputEl.value = '';
		this.autoResizeTextarea();

		// Disable input while processing
		this.isProcessing = true;
		this.inputEl.disabled = true;
		this.sendButton.addClass('disabled');

		// Render user message
		const userMessage: ChatMessage = {
			role: 'user',
			content: text,
			timestamp: Date.now()
		};
		this.renderMessage(userMessage);
		this.scrollToBottom();

		// Show typing indicator
		const typingIndicator = this.showTypingIndicator();

		try {
			// Get AI response
			const response = await this.chatService.sendMessage(
				text,
				this.temperature,
				this.maxTokens
			);

			// Remove typing indicator
			typingIndicator.remove();

			// Render assistant message
			const assistantMessage: ChatMessage = {
				role: 'assistant',
				content: response,
				timestamp: Date.now()
			};
			this.renderMessage(assistantMessage);
			this.scrollToBottom();
		} catch (error) {
			// Remove typing indicator
			typingIndicator.remove();

			// Show error message
			const errorMessage: ChatMessage = {
				role: 'assistant',
				content: '❌ Sorry, I encountered an error. Please check your API key in settings and try again.',
				timestamp: Date.now()
			};
			this.renderMessage(errorMessage);
			this.scrollToBottom();
		} finally {
			// Re-enable input
			this.isProcessing = false;
			this.inputEl.disabled = false;
			this.sendButton.removeClass('disabled');
			this.inputEl.focus();
		}
	}

	private renderMessage(message: ChatMessage) {
		const messageEl = this.messagesContainer.createDiv(`chat-message chat-message-${message.role}`);

		const avatar = messageEl.createDiv('chat-message-avatar');
		if (message.role === 'user') {
			setIcon(avatar, 'user');
		} else {
			setIcon(avatar, 'sparkles');
		}

		const content = messageEl.createDiv('chat-message-content');

		// Parse markdown-like content
		const contentText = content.createDiv('chat-message-text');
		this.renderMarkdown(contentText, message.content);

		const timestamp = messageEl.createDiv('chat-message-timestamp');
		timestamp.setText(this.formatTimestamp(message.timestamp));
	}

	private renderMarkdown(container: HTMLElement, text: string) {
		// Simple markdown rendering for code blocks and basic formatting
		const lines = text.split('\n');
		let inCodeBlock = false;
		let codeBlockContent = '';
		let codeLanguage = '';

		lines.forEach(line => {
			if (line.startsWith('```')) {
				if (inCodeBlock) {
					// End code block
					const codeBlock = container.createEl('pre');
					const code = codeBlock.createEl('code');
					if (codeLanguage) {
						code.addClass(`language-${codeLanguage}`);
					}
					code.setText(codeBlockContent.trim());
					codeBlockContent = '';
					codeLanguage = '';
					inCodeBlock = false;
				} else {
					// Start code block
					inCodeBlock = true;
					codeLanguage = line.slice(3).trim();
				}
			} else if (inCodeBlock) {
				codeBlockContent += line + '\n';
			} else {
				// Regular text
				const p = container.createEl('p');
				p.innerHTML = this.parseInlineMarkdown(line);
			}
		});
	}

	private parseInlineMarkdown(text: string): string {
		// Bold
		text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
		// Italic
		text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
		// Inline code
		text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
		return text;
	}

	private showTypingIndicator(): HTMLElement {
		const indicator = this.messagesContainer.createDiv('chat-message chat-message-assistant typing-indicator');

		const avatar = indicator.createDiv('chat-message-avatar');
		setIcon(avatar, 'sparkles');

		const content = indicator.createDiv('chat-message-content');
		const dots = content.createDiv('typing-dots');
		dots.createSpan('dot');
		dots.createSpan('dot');
		dots.createSpan('dot');

		this.scrollToBottom();
		return indicator;
	}

	private scrollToBottom() {
		setTimeout(() => {
			this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
		}, 10);
	}

	private formatTimestamp(timestamp: number): string {
		const date = new Date(timestamp);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffMins = Math.floor(diffMs / 60000);

		if (diffMins < 1) return 'Just now';
		if (diffMins < 60) return `${diffMins}m ago`;
		if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;

		return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	}

	private clearConversation() {
		this.chatService.clearConversation();
		this.messagesContainer.empty();
		this.inputEl.focus();
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}
