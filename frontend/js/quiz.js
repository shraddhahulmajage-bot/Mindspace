document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const optionsGrid = document.getElementById('options-grid');
    const questionContainer = document.getElementById('question-container');
    const resultScreen = document.getElementById('result-screen');
    const nextBtn = document.getElementById('next-btn');
    const backBtn = document.getElementById('back-btn');
    const progressBar = document.getElementById('quiz-progress-bar');
    const stepLabel = document.getElementById('quiz-step-label');
    const categoryLabel = document.getElementById('quiz-category-label');
    const questionText = document.getElementById('question-text');
    const questionDesc = document.getElementById('question-desc');
    const finishBtn = document.getElementById('finish-btn');

    const questions = [
        {
            category: "Emotional State",
            question: "Lately, does starting your day feel like a climb up a steep mountain?",
            desc: "Reflect on that first moment you wake up. Is it curiosity or immediate exhaustion?",
            options: [
                { text: "I feel light and ready", desc: "Energy flows naturally", score: 0, icon: "sunny" },
                { text: "A bit heavy, but manageable", desc: "Just need some coffee", score: 1, icon: "cloudy" },
                { text: "It's a struggle most days", desc: "Hitting snooze repeatedly", score: 2, icon: "thunderstorm" },
                { text: "I feel paralyzed by the day", desc: "I just want to stay hidden", score: 3, icon: "dark_mode" }
            ]
        },
        {
            category: "Social Connection",
            question: "How do you feel when your phone buzzes with a social invitation?",
            desc: "Pay attention to your gut reaction before you even read the name.",
            options: [
                { text: "Excitement and connection", desc: "I love being included", score: 0, icon: "favorite" },
                { text: "Neutral / depends on who it is", desc: "Standard social battery", score: 1, icon: "person" },
                { text: "Slight dread / obligation", desc: "I feel I 'should' go", score: 2, icon: "visibility_off" },
                { text: "Immediate urge to ignore it", desc: "Interacting feels painful", score: 3, icon: "block" }
            ]
        },
        {
            category: "Inner Narrative",
            question: "How loud is the 'critic' inside your head right now?",
            desc: "We all have an inner voice. Is yours a coach or a judge today?",
            options: [
                { text: "Quiet and supportive", desc: "I'm being kind to myself", score: 0, icon: "volunteer_activism" },
                { text: "Occasional nagging", desc: "Sometimes I'm too hard", score: 1, icon: "chat_bubble" },
                { text: "Constant whispering of doubt", desc: "Feeling never good enough", score: 2, icon: "priority_high" },
                { text: "It's a roar of negativity", desc: "Total self-judgment", score: 3, icon: "gavel" }
            ]
        },
        {
            category: "Physical Tension",
            question: "If you relax your shoulders right now, how far do they drop?",
            desc: "Often, our bodies realize our stress before our minds do.",
            options: [
                { text: "They were already relaxed", desc: "My body feels light", score: 0, icon: "spa" },
                { text: "A small, noticeable drop", desc: "Carrying a bit of work", score: 1, icon: "fitness_center" },
                { text: "A significant, heavy drop", desc: "Tension is my baseline", score: 2, icon: "warning" },
                { text: "My whole body feels rigid", desc: "I am constantly 'on guard'", score: 3, icon: "lock" }
            ]
        },
        {
            category: "Joy & Interest",
            question: "When was the last time a small thing brought a genuine smile?",
            desc: "Losing interest in small joys is a quiet sign of emotional clutter.",
            options: [
                { text: "Just today/yesterday", desc: "I see beauty in the small", score: 0, icon: "mood" },
                { text: "A few days ago", desc: "Trying to stay positive", score: 1, icon: "wb_sunny" },
                { text: "I can't really remember", desc: "Everything feels grey", score: 2, icon: "blur_on" },
                { text: "Joy feels like a foreign concept", desc: "Complete emotional numbness", score: 3, icon: "sentiment_very_dissatisfied" }
            ]
        }
    ];

    let currentStep = 0;
    let totalScore = 0;
    let selectedScore = null;

    const renderQuestion = () => {
        const q = questions[currentStep];
        stepLabel.textContent = `Step ${currentStep + 1} of ${questions.length}`;
        categoryLabel.textContent = q.category;
        questionText.textContent = q.question;
        questionDesc.textContent = q.desc;
        
        const percent = ((currentStep) / questions.length) * 100;
        progressBar.style.width = `${percent}%`;

        optionsGrid.innerHTML = '';
        q.options.forEach((opt) => {
            const btn = document.createElement('div');
            btn.className = "quiz-option p-6 rounded-[2rem] flex items-center gap-6 group";
            btn.innerHTML = `
                <div class="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-teal-50 transition-colors">
                    <span class="material-symbols-outlined text-slate-400 group-hover:text-teal-600 transition-colors text-2xl">${opt.icon}</span>
                </div>
                <div>
                    <h4 class="font-black text-sm text-slate-900">${opt.text}</h4>
                    <p class="text-[10px] font-medium text-slate-400">${opt.desc}</p>
                </div>
            `;
            btn.onclick = () => {
                document.querySelectorAll('.quiz-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedScore = opt.score;
                nextBtn.disabled = false;
            };
            optionsGrid.appendChild(btn);
        });

        nextBtn.disabled = true;
        nextBtn.innerHTML = currentStep === questions.length - 1 ? 'Finish Assessment ↗' : 'Next Step ↗';
    };

    nextBtn.onclick = () => {
        totalScore += selectedScore;
        if (currentStep < questions.length - 1) {
            currentStep++;
            renderQuestion();
        } else {
            showResults();
        }
    };

    backBtn.onclick = () => {
        if (currentStep > 0) {
            currentStep--;
            renderQuestion();
        } else {
            window.location.href = '/dashboard';
        }
    };

    const showResults = () => {
        questionContainer.classList.add('hidden');
        resultScreen.classList.remove('hidden');
        progressBar.style.width = `100%`;

        const scoreDesc = document.getElementById('result-score-desc');
        const detailedDesc = document.getElementById('result-detailed-desc');
        const resultTitle = document.getElementById('result-title');
        
        let title = ""; let desc = ""; let sympathy = "";

        if (totalScore <= 3) {
            title = "Steady & Resilient"; sympathy = "You are handling life's waves with grace.";
            desc = "Your foundation is strong. Continue your current practices and stay mindful.";
        } else if (totalScore <= 7) {
            title = "Navigating Turbulence"; sympathy = "I can see you're carrying a few extra weights today.";
            desc = "You're in a phase of moderate stress. It's time to prioritize micro-breaks and gentle self-care.";
        } else if (totalScore <= 11) {
            title = "Significant Burden"; sympathy = "I hear the exhaustion in your choices. You aren't alone.";
            desc = "You are approaching burnout. Your mind is asking for a pause. Try saying 'no' to one extra obligation today.";
        } else {
            title = "Deep Sanctuary Needed"; sympathy = "I am deeply sorry you're feeling this weight. Please, take a breath.";
            desc = "Your distress level is very high. This isn't just a bad day—it's a signal to seek significant rest and perhaps professional support.";
        }

        resultTitle.textContent = `${title}`;
        scoreDesc.textContent = sympathy;
        detailedDesc.textContent = desc;
    };

    finishBtn.onclick = () => { window.location.href = '/dashboard'; };
    renderQuestion();
});
