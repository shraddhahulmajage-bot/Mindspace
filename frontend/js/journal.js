document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const editor = document.getElementById('journal-editor');
    const pastEntriesContainer = document.getElementById('past-entries-container');
    const saveBtn = document.getElementById('save-journal-btn');
    const wordCountEl = document.getElementById('word-count');
    
    // --- Current Date Display ---
    const currentDateDisplay = document.getElementById('current-date-display');
    if (currentDateDisplay) {
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }

    // --- Word Count Logic ---
    if (editor) {
        editor.addEventListener('input', () => {
            const text = editor.innerText.trim();
            const words = text ? text.split(/\s+/).length : 0;
            if (wordCountEl) wordCountEl.textContent = `${words} Words`;
        });
    }

    // --- Load Past Entries ---
    const loadPastEntries = async () => {
        if (!token) return;
        try {
            const res = await fetch('/api/journal', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const entries = await res.json();
                renderPastEntries(entries);
            }
        } catch (err) {
            console.error("Error loading entries:", err);
        }
    };

    const renderPastEntries = (entries) => {
        const countBadge = document.getElementById('entry-count-badge');
        if (countBadge) countBadge.textContent = entries.length;

        if (!pastEntriesContainer) return;
        if (entries.length === 0) {
            pastEntriesContainer.innerHTML = `
                <div class="text-center py-12 opacity-20">
                    <span class="material-symbols-outlined text-3xl mb-2">hourglass_empty</span>
                    <p class="text-[9px] font-black uppercase">Silent Sands...</p>
                </div>`;
            return;
        }

        pastEntriesContainer.innerHTML = '';
        entries.forEach(entry => {
            const date = new Date(entry.created_at);
            const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

            const div = document.createElement('button');
            div.className = "w-full text-left p-5 bg-slate-50 rounded-2xl border border-transparent hover:border-teal-600/30 hover:bg-white hover:shadow-xl transition-all group relative overflow-hidden";
            div.innerHTML = `
                <div class="absolute right-0 top-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span class="material-symbols-outlined text-xs text-teal-600">lock_open</span>
                </div>
                <h4 class="text-[10px] font-black text-slate-900 truncate pr-6 uppercase tracking-tight">${entry.title || 'Untitled Reflection'}</h4>
                <div class="flex items-center gap-2 mt-2">
                    <span class="text-[8px] font-black text-slate-400 uppercase tracking-widest">${formattedDate}</span>
                    <span class="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span class="text-[8px] font-black text-teal-600 uppercase tracking-widest">${formattedTime}</span>
                </div>
            `;
            
            div.onclick = () => openUnlockModal(entry.id);
            pastEntriesContainer.appendChild(div);
        });
    };

    // --- AI Reflection Report Logic ---
    const generateReportBtn = document.getElementById('generate-journal-report');
    const reportContent = document.getElementById('report-content');

    if (generateReportBtn) {
        generateReportBtn.onclick = async () => {
            generateReportBtn.disabled = true;
            generateReportBtn.innerHTML = 'Analyzing...';
            try {
                const res = await fetch('/api/journal/report', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    renderReport(data);
                }
            } catch (err) {
                console.error("Report failed:", err);
            } finally {
                generateReportBtn.disabled = false;
                generateReportBtn.innerHTML = 'Generate Analysis';
            }
        };
    }

    const renderReport = (report) => {
        if (!reportContent) return;
        reportContent.innerHTML = `
            <div class="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <h4 class="text-[8px] font-black text-teal-400 uppercase tracking-widest mb-1">Neural Trend</h4>
                    <p class="text-[10px] text-slate-300 leading-relaxed font-medium">${report.trend}</p>
                </div>
                <div class="p-4 bg-teal-500/20 rounded-2xl border border-teal-500/20">
                    <h4 class="text-[8px] font-black text-white uppercase tracking-widest mb-2 flex items-center gap-2">
                        <span class="material-symbols-outlined text-[10px]">psychology</span> AI Realization
                    </h4>
                    <p class="text-[10px] text-white font-bold leading-relaxed italic">"${report.insight}"</p>
                </div>
                <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <h4 class="text-[8px] font-black text-teal-400 uppercase tracking-widest mb-2">Deeper Layer</h4>
                    <p class="text-[10px] text-slate-300 font-medium">${report.realization}</p>
                    <p class="text-[9px] text-teal-400 mt-3 font-black uppercase tracking-widest">Action: ${report.step}</p>
                </div>
            </div>
        `;
    };

    // --- Unlock Logic ---
    let pendingEntryId = null;
    const unlockModal = document.getElementById('unlock-modal');
    const passwordInput = document.getElementById('unlock-password');
    const unlockError = document.getElementById('unlock-error');
    
    const openUnlockModal = (id) => {
        pendingEntryId = id;
        unlockModal.classList.remove('hidden');
        unlockModal.classList.add('flex');
        passwordInput.value = '';
        unlockError.classList.add('hidden');
        passwordInput.focus();
    };

    const closeModal = (modal) => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    };

    document.getElementById('cancel-unlock').onclick = () => closeModal(unlockModal);

    document.getElementById('confirm-unlock').onclick = async () => {
        const password = passwordInput.value;
        if (!password) return;
        try {
            const res = await fetch('/api/journal/unlock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ entryId: pendingEntryId, password })
            });
            const data = await res.json();
            if (res.ok) {
                closeModal(unlockModal);
                showFullEntry(data);
            } else {
                unlockError.classList.remove('hidden');
            }
        } catch (err) { }
    };

    // --- Entry View ---
    const entryViewModal = document.getElementById('entry-view-modal');
    const showFullEntry = (entry) => {
        const date = new Date(entry.created_at);
        document.getElementById('view-entry-title').textContent = entry.title || 'My Reflection';
        document.getElementById('view-entry-date').textContent = date.toLocaleString('en-US', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' 
        });
        document.getElementById('view-entry-content').innerHTML = entry.entry_text;
        entryViewModal.classList.remove('hidden');
        entryViewModal.classList.add('flex');
    };

    document.getElementById('close-entry-view').onclick = () => closeModal(entryViewModal);

    // --- Save Logic ---
    if (saveBtn) {
        saveBtn.onclick = async () => {
            const title = document.getElementById('journal-title-input').value.trim();
            const text = editor.innerHTML;
            
            if (!title) return alert("Please name your reflection.");
            if (!text.trim() || text === '<br>') return alert("Write something first.");

            try {
                const res = await fetch('/api/journal/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ entry: text, title: title })
                });

                if (res.ok) {
                    const data = await res.json();
                    editor.innerHTML = '';
                    document.getElementById('journal-title-input').value = '';
                    if (wordCountEl) wordCountEl.textContent = '0 Words';
                    alert(data.bonus ? "🌟 POSITIVITY BONUS! +50 XP" : "Reflection saved! +30 XP 🌿");
                    loadPastEntries();
                }
            } catch (err) { alert("Save failed."); }
        };
    }

    // --- Calendar & Features ---
    const renderCalendar = () => {
        const container = document.getElementById('calendar-days');
        if (!container) return;
        const now = new Date();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
        const currentDay = now.getDate();

        container.innerHTML = '';
        for (let i = 0; i < firstDay; i++) {
            const empty = document.createElement('div');
            container.appendChild(empty);
        }
        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement('div');
            const isToday = day === currentDay;
            dayEl.className = `p-2 rounded-xl aspect-square flex items-center justify-center cursor-pointer text-[10px] font-black transition-all ${
                isToday ? 'bg-teal-600 text-white shadow-lg' : 'hover:bg-teal-50 text-slate-400'
            }`;
            dayEl.textContent = day;
            container.appendChild(dayEl);
        }
    };

    const emojiBtn = document.getElementById('emoji-btn');
    const emojiPicker = document.getElementById('emoji-picker');
    if (emojiBtn && emojiPicker) {
        emojiBtn.onclick = () => emojiPicker.classList.toggle('hidden');
        document.querySelectorAll('.emoji-item').forEach(emoji => {
            emoji.onclick = () => {
                editor.focus();
                document.execCommand('insertHTML', false, emoji.textContent);
                emojiPicker.classList.add('hidden');
            };
        });
    }

    const attachBtn = document.getElementById('attach-btn');
    const imageUpload = document.getElementById('image-upload');
    if (attachBtn && imageUpload) {
        attachBtn.onclick = () => imageUpload.click();
        imageUpload.onchange = function() {
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = `<img src="${e.target.result}" /> <br/>`;
                    editor.focus();
                    document.execCommand('insertHTML', false, img);
                };
                reader.readAsDataURL(this.files[0]);
            }
        };
    }

    loadPastEntries();
    renderCalendar();
});
