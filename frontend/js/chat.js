document.addEventListener('DOMContentLoaded', () => {
    const inputField = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-btn');
    const voiceButton = document.getElementById('voice-btn');
    const messagesContainer = document.getElementById('chat-messages');
    const reportBtn = document.getElementById('generate-chat-report');
    const sentimentStatus = document.getElementById('sentiment-status');
    const badgeCountLabel = document.getElementById('badge-count');
    const token = localStorage.getItem('token');

    let unlockedBadges = new Set();
    let isListening = false;

    if (!sendButton || !inputField || !messagesContainer) return;

    // --- SPEECH RECOGNITION ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.onstart = () => { isListening = true; voiceButton.classList.add('text-red-500', 'animate-pulse'); };
        recognition.onresult = (event) => { inputField.value = event.results[0][0].transcript; sendMessage(); };
        recognition.onend = () => { isListening = false; voiceButton.classList.remove('text-red-500', 'animate-pulse'); };
    }
    voiceButton.onclick = () => { if (!recognition) return; isListening ? recognition.stop() : recognition.start(); };

    // --- CHAT LOGIC ---
    const sendMessage = async () => {
        const message = inputField.value.trim();
        if (!message) return;

        renderMessage(message, 'user');
        inputField.value = '';

        // Show Typing Indicator
        const typingId = showTypingIndicator();

        try {
            const res = await fetch('/api/chat/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ message })
            });
            const data = await res.json();
            
            removeTypingIndicator(typingId);

            if (res.ok) {
                renderMessage(data.reply, 'bot', data.sentiment);
                updateEmotionalStatus(data.sentiment);
                processBadges(data.sentiment, message);
            }
        } catch (err) {
            removeTypingIndicator(typingId);
        }
    };

    sendButton.onclick = sendMessage;
    inputField.onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };

    function renderMessage(text, sender, sentiment = null) {
        const msgDiv = document.createElement('div');
        msgDiv.className = sender === 'user' ? 'flex justify-end mb-8 animate-in fade-in slide-in-from-right-4' : 'flex justify-start gap-4 mb-8';
        
        let content = '';
        if (sender === 'user') {
            content = `
                <div class="flex items-start gap-4">
                    <div class="max-w-[85%] md:max-w-md bg-teal-600 text-white px-6 py-4 rounded-[2rem] rounded-tr-none shadow-xl shadow-teal-600/10">
                        <p class="text-sm font-medium leading-relaxed">${text}</p>
                    </div>
                    <img src="https://i.pravatar.cc/150?u=mindspace_user" class="w-10 h-10 rounded-2xl object-cover border-2 border-white shadow-md">
                </div>
            `;
            msgDiv.innerHTML = content;
        } else {
            let badgeHtml = sentiment ? `<div class="flex items-center gap-1.5 mb-2 px-2.5 py-1 rounded-full w-max text-[8px] font-black tracking-widest uppercase bg-teal-50 text-teal-600 border border-teal-100"><span class="material-symbols-outlined text-[10px]">psychology</span>${sentiment}</div>` : '';
            content = `
                <img src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=100&q=80" class="w-10 h-10 rounded-2xl object-cover shadow-lg border-2 border-white flex-shrink-0">
                <div class="max-w-[85%] md:max-w-xl bg-white/90 border border-white/20 text-slate-600 px-6 py-4 rounded-[2rem] rounded-tl-none shadow-sm backdrop-blur-md">
                    ${badgeHtml}
                    <p id="bot-text-${Date.now()}" class="text-sm font-medium leading-relaxed bot-text-stream"></p>
                </div>
            `;
            msgDiv.innerHTML = content;
            streamText(msgDiv.querySelector('.bot-text-stream'), text);
        }
        
        messagesContainer.appendChild(msgDiv);
        scrollToBottom();
    }

    function streamText(element, text) {
        const words = text.split(' ');
        let i = 0;
        const interval = setInterval(() => {
            if (i < words.length) {
                element.textContent += words[i] + ' ';
                i++;
                scrollToBottom();
            } else {
                clearInterval(interval);
            }
        }, 40); // 40ms per word for a "real-time" streaming feel
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const typingDiv = document.createElement('div');
        typingDiv.id = id;
        typingDiv.className = 'flex justify-start gap-4 mb-8 animate-in fade-in';
        typingDiv.innerHTML = `
            <img src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=100&q=80" class="w-10 h-10 rounded-2xl object-cover shadow-lg grayscale opacity-50">
            <div class="bg-white/50 border border-white/20 px-6 py-4 rounded-[2rem] rounded-tl-none flex items-center gap-1">
                <span class="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                <span class="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span class="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        scrollToBottom();
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function scrollToBottom() {
        messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior: 'smooth' });
    }

    function updateEmotionalStatus(sentiment) {
        if (!sentiment) return;
        sentimentStatus.textContent = `Vibration: ${sentiment}`;
    }

    function processBadges(sentiment, message) {
        const s = sentiment.toLowerCase();
        const m = message.toLowerCase();
        if (m.length > 50 && !unlockedBadges.has('aware')) unlockBadge('badge-aware', 'aware');
        if ((s.includes('anxious') || s.includes('stress')) && !unlockedBadges.has('resilient')) unlockBadge('badge-resilient', 'resilient');
        if ((s.includes('happy') || s.includes('good') || s.includes('great')) && !unlockedBadges.has('optimistic')) unlockBadge('badge-optimistic', 'optimistic');
        if (messagesContainer.children.length > 15 && !unlockedBadges.has('brave')) unlockBadge('badge-brave', 'brave');
    }

    function unlockBadge(elementId, id) {
        const el = document.getElementById(elementId);
        if (el && !unlockedBadges.has(id)) {
            unlockedBadges.add(id);
            el.classList.remove('opacity-20', 'grayscale');
            el.classList.add('badge-pulse', 'bg-teal-600/10');
            badgeCountLabel.textContent = `${unlockedBadges.size}/4`;
        }
    }

    if (reportBtn) {
        reportBtn.onclick = async () => {
            reportBtn.innerHTML = 'Synthesizing...';
            try {
                const res = await fetch('/api/chat/report', { headers: { 'Authorization': `Bearer ${token}` } });
                const data = await res.json();
                if (res.ok) renderMessage(data.report, 'bot', 'Collective Insight');
            } catch (err) { }
            reportBtn.innerHTML = 'Generate Insight Report';
        };
    }
});
