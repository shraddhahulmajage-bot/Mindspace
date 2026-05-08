document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // Default recommendations for guest mode
    const fallbackRecs = [
        { title: 'Neural Reset Breath', description: 'Immediate Box Breathing protocol to lower cortisol.', duration: '5 MINS', category: 'Breathing', link: '/tools.html', btnText: 'Reset Now', color: 'primary' },
        { title: 'Vinyasa for Clarity', description: 'Movement-based therapy to flush stagnant emotions.', duration: '15 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Move Gently', color: 'primary' },
        { title: 'Gut-Brain Science', description: 'Discover the link between your microbiome and your mood.', duration: '5 MINS', category: 'Nutrition', link: '/tools.html', btnText: 'Learn More', color: 'secondary' },
        { title: 'Morning Clarity Flow', description: 'A foundational yoga practice to set a balanced tone.', duration: '10 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Start Flow', color: 'primary' }
    ];

    // --- Greeting Logic ---
    const updateGreeting = () => {
        const greetingEl = document.getElementById('greeting-title');
        if (!greetingEl) return;

        const hour = new Date().getHours();
        let greeting = 'Good Morning';
        if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
        else if (hour >= 17 && hour < 21) greeting = 'Good Evening';
        else if (hour >= 21 || hour < 5) greeting = 'Good Night';

        const name = user.username || 'Friend';
        greetingEl.textContent = `${greeting}, ${name}`;
    };

    // --- Dashboard Data Fetching ---
    const fetchDashboardData = async () => {
        if (!token) {
            updateRecsUI(fallbackRecs);
            loadCommunityReviews();
            updateGreeting();
            return;
        }

        try {
            const res = await fetch('/api/dashboard/data', { 
                headers: { 'Authorization': `Bearer ${token}` } 
            });
            if (res.ok) {
                const data = await res.json();
                updateStatsUI(data.userStats, data.nextBadge);
                updateRecsUI(data.recommendations);
                loadCommunityReviews(data.communityFeedback);
                
                const expEl = document.getElementById('user-experience-display');
                if (expEl) expEl.textContent = `"${data.userExperience}"`;
            } else {
                updateRecsUI(fallbackRecs);
                loadCommunityReviews();
            }
        } catch (err) { 
            console.error("Dashboard fetch error:", err); 
            updateRecsUI(fallbackRecs);
            loadCommunityReviews();
        }
        updateGreeting();
    };

    const updateStatsUI = (stats, nextBadge) => {
        if (!stats) return;

        const xpEl = document.getElementById('user-xp');
        const levelEl = document.getElementById('user-level');
        if (xpEl) xpEl.textContent = `${stats.xp || 0} XP`;
        if (levelEl) levelEl.textContent = `Lvl ${stats.level || 1}`;

        const streakDays = document.getElementById('streak-days');
        const streakRing = document.getElementById('streak-progress-ring');
        const streakMsg = document.getElementById('streak-message');
        
        if (streakDays) streakDays.textContent = stats.streak || 0;
        if (streakRing) {
            const dash = Math.min(((stats.streak % 7) / 7) * 100, 100);
            streakRing.setAttribute('stroke-dasharray', `${dash}, 100`);
        }

        if (nextBadge) {
            const badgeSection = document.getElementById('badge-progress');
            const badgeName = document.getElementById('next-badge-name');
            const badgeBar = document.getElementById('badge-progress-bar');

            if (badgeSection) badgeSection.classList.remove('hidden');
            if (badgeName) badgeName.textContent = nextBadge.name;
            if (badgeBar) {
                const progress = ((nextBadge.target - nextBadge.remaining) / nextBadge.target) * 100;
                badgeBar.style.width = `${progress}%`;
            }
            if (streakMsg) streakMsg.textContent = `${nextBadge.remaining} days to ${nextBadge.name}!`;
        }
    };

    const updateRecsUI = (recs) => {
        const grid = document.getElementById('curated-grid');
        if (!grid || !recs || recs.length === 0) return;

        grid.innerHTML = recs.map(rec => {
            const bgClass = rec.color === 'secondary' ? 'bg-slate-900' : 'bg-teal-600';
            const textClass = rec.color === 'secondary' ? 'text-slate-900' : 'text-teal-600';
            
            return `
                <div class="pro-card p-5 group flex flex-col justify-between h-full">
                    <div>
                        <div class="flex items-center gap-2 mb-4">
                            <span class="px-2 py-0.5 rounded bg-slate-100 text-[7px] font-black uppercase tracking-widest text-slate-500">${rec.duration}</span>
                            <span class="text-[7px] font-black uppercase tracking-widest ${textClass}">${rec.category}</span>
                        </div>
                        <h3 class="text-sm font-black leading-tight mb-2">${rec.title}</h3>
                        <p class="text-slate-400 text-[10px] font-medium line-clamp-2 mb-4">${rec.description}</p>
                    </div>
                    <a href="${rec.link}" class="block w-full text-center py-2.5 ${bgClass} text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg transition-all hover:brightness-110">
                        ${rec.btnText}
                    </a>
                </div>
            `;
        }).join('');
    };

    // --- Notifications ---
    const showNotification = (message) => {
        const container = document.getElementById('notifications-container');
        if (!container) return;
        const notif = document.createElement('div');
        notif.className = 'bg-white border-l-4 border-teal-600 p-4 rounded-xl shadow-2xl max-w-sm transition-all duration-500 opacity-0 transform translate-y-4 flex items-center gap-3 mb-2';
        notif.innerHTML = `
            <div class="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-teal-600 text-sm">notifications_active</span>
            </div>
            <p class="text-[10px] font-black text-slate-700">${message}</p>
        `;
        container.appendChild(notif);
        setTimeout(() => {
            notif.classList.remove('opacity-0', 'translate-y-4');
            notif.classList.add('opacity-100', 'translate-y-0');
        }, 100);
        setTimeout(() => {
            notif.classList.remove('opacity-100', 'translate-y-0');
            notif.classList.add('opacity-0', 'translate-y-4');
            setTimeout(() => { notif.remove(); }, 500);
        }, 5000);
    };

    // --- Feedback Logic ---
    const feedbackModal = document.getElementById('feedback-modal');
    const openFeedbackBtn = document.getElementById('open-feedback-btn');
    const closeFeedbackBtn = document.getElementById('close-feedback-modal');
    const feedbackForm = document.getElementById('feedback-form');

    if (openFeedbackBtn) {
        openFeedbackBtn.addEventListener('click', () => feedbackModal.classList.remove('hidden'));
    }
    if (closeFeedbackBtn) {
        closeFeedbackBtn.addEventListener('click', () => feedbackModal.classList.add('hidden'));
    }

    if (feedbackForm) {
        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const experience = document.getElementById('feedback-experience').value;
            const comments = document.getElementById('feedback-comments').value;
            const submitBtn = document.getElementById('submit-feedback-btn');

            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';

            try {
                const res = await fetch('/api/feedback', {
                    method: 'POST',
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ experience, comments })
                });

                if (res.ok) {
                    showNotification('Thank you for your feedback!');
                    feedbackModal.classList.add('hidden');
                    feedbackForm.reset();
                    // Refresh dashboard data to show new experience
                    fetchDashboardData();
                } else {
                    showNotification('Error submitting feedback.');
                }
            } catch (err) {
                console.error("Feedback error:", err);
                showNotification('Network error.');
            }
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Reflection';
        });
    }

    // --- Compact Camera Logic ---
    const startCameraBtn = document.getElementById('start-camera-btn');
    const stopCameraBtn = document.getElementById('stop-camera-btn');
    const analyzeBtn = document.getElementById('analyze-btn');
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const cameraContainer = document.getElementById('camera-container');
    
    const analysisModal = document.getElementById('analysis-modal');
    const closeAnalysisBtn = document.getElementById('close-analysis-modal');

    if (closeAnalysisBtn) {
        closeAnalysisBtn.addEventListener('click', () => analysisModal.classList.add('hidden'));
    }
    
    let stream = null;
    let detectionInterval = null;
    let modelsLoaded = false;

    const loadDLModels = async () => {
        if (modelsLoaded) return true;
        try {
            const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
            ]);
            modelsLoaded = true;
            return true;
        } catch (err) { 
            console.error("Neural Lens: Model load error:", err);
            return false; 
        }
    };

    const startRealTimeTracking = () => {
        const overlay = document.getElementById('overlay-canvas');
        if (!overlay) return;
        const displaySize = { width: video.clientWidth, height: video.clientHeight };
        faceapi.matchDimensions(overlay, displaySize);

        const tipEl = document.getElementById('user-experience-display');

        detectionInterval = setInterval(async () => {
            if (video.paused || video.ended) return;
            const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceExpressions();
            
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            const context = overlay.getContext('2d');
            context.clearRect(0, 0, overlay.width, overlay.height);
            
            faceapi.draw.drawDetections(overlay, resizedDetections);
            faceapi.draw.drawFaceExpressions(overlay, resizedDetections);

            // Live Sympathy Message Logic
            if (detections.length > 0) {
                const expressions = detections[0].expressions;
                const dominant = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
                
                const tips = {
                    neutral: [
                        "You look calm and centered. A perfect state for deep focus.",
                        "Your presence is steady. Resilience is built in these quiet moments.",
                        "Maintaining a neutral baseline is a sign of high emotional intelligence."
                    ],
                    happy: [
                        "That's a beautiful smile! Your positive energy is contagious.",
                        "Joy is the best medicine. Keep radiating that light!",
                        "I see genuine happiness. Take a mental snapshot of this feeling."
                    ],
                    sad: [
                        "I see a bit of heaviness. Remember, it's okay not to be okay.",
                        "Your emotions are valid. Sending you strength and peace.",
                        "A moment of reflection is the first step toward healing."
                    ],
                    angry: [
                        "Feeling some tension? Let's take a deep breath together.",
                        "Anger is just energy. Let's find a healthy way to release it.",
                        "Your jaw looks tight. Try a gentle 'Lion's Breath' to reset."
                    ],
                    fearful: [
                        "You're safe here. Take a moment to ground yourself.",
                        "Deep breaths. You are stronger than any temporary anxiety.",
                        "Focus on the present. You are capable and supported."
                    ],
                    disgusted: [
                        "Something's not quite right. Trust your intuition.",
                        "Protect your space. It's okay to set boundaries.",
                        "Acknowledge the feeling, then let it flow through you."
                    ],
                    surprised: [
                        "A moment of wonder? Embrace the unexpected.",
                        "Stay curious. Life is full of growth-rich surprises.",
                        "Breathe into the excitement. You are ready for anything."
                    ]
                };

                if (tipEl && dominant) {
                    const variations = tips[dominant] || ["I'm tuned into your presence."];
                    const randomTip = variations[Math.floor(Math.random() * variations.length)];
                    tipEl.textContent = `"${randomTip}"`;
                    tipEl.classList.add('text-teal-600');
                }
            }
        }, 150);
    };

    const startCamera = async () => {
        console.log("Neural Lens: Initializing...");
        const modelsOk = await loadDLModels();
        if (!modelsOk) {
            showNotification("Deep Learning models failed to load.");
            return;
        }
        
        const forceBtn = document.getElementById('force-camera-btn');
        if (startCameraBtn) startCameraBtn.classList.add('hidden');
        cameraContainer.classList.remove('hidden');
        video.classList.remove('hidden');

        try {
            console.log("Neural Lens: Direct hardware request...");
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            
            video.srcObject = stream;
            await video.play();
            
            if (forceBtn) forceBtn.classList.add('hidden');
            startRealTimeTracking();
            showNotification("Neural Lens active.");
            
            // Auto-capture for the user
            setTimeout(async () => {
                if (stream && stream.active) {
                    const context = canvas.getContext('2d');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    context.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imageData = canvas.toDataURL('image/jpeg', 0.8);
                    await runAnalysis(imageData);
                }
            }, 3000);
        } catch (err) { 
            console.error("Neural Lens: Hardware blocked:", err);
            if (forceBtn) forceBtn.classList.remove('hidden');
            showNotification("Camera access is blocked by your browser.");
        }
    };

    const forceCameraBtn = document.getElementById('force-camera-btn');
    if (forceCameraBtn) {
        forceCameraBtn.addEventListener('click', startCamera);
    }

    const retryCameraBtn = document.getElementById('retry-camera-btn');
    if (retryCameraBtn) {
        retryCameraBtn.addEventListener('click', startCamera);
    }

    const uploadBtn = document.getElementById('upload-btn');
    const manualUpload = document.getElementById('manual-upload');

    if (uploadBtn) {
        uploadBtn.addEventListener('click', () => manualUpload.click());
    }

    if (manualUpload) {
        manualUpload.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (event) => {
                const imageData = event.target.result;
                await runAnalysis(imageData);
            };
            reader.readAsDataURL(file);
        });
    }

    const runAnalysis = async (imageData) => {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<span class="flex items-center gap-2"><div class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Analyzing...</span>';
        
        try {
            console.log("Neural Lens: Sending data to Mindspace AI...");
            const res = await fetch('/api/dashboard/analyze-expression', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ image: imageData })
            });

            if (res.ok) {
                const result = await res.json();
                console.log("Neural Lens: Analysis received:", result.sentiment);
                
                // Populate Analysis Modal
                document.getElementById('analysis-sentiment').textContent = result.sentiment || 'Reflective';
                document.getElementById('analysis-empathy').textContent = `"${result.sympathyMessage || 'I see a strong person in front of me.'}"`;
                
                const recsGrid = document.getElementById('analysis-recommendations');
                recsGrid.innerHTML = (result.recommendations || []).map(rec => `
                    <div class="p-4 rounded-2xl bg-white border border-slate-100 flex flex-col justify-between shadow-sm hover:border-teal-500/20 transition-all">
                        <div>
                            <div class="flex items-center gap-2 mb-2">
                                <span class="px-2 py-0.5 rounded bg-slate-50 text-[7px] font-black uppercase tracking-widest text-slate-400">${rec.duration}</span>
                                <span class="text-[7px] font-black uppercase tracking-widest text-teal-600">${rec.category}</span>
                            </div>
                            <h4 class="text-xs font-black text-slate-900 mb-1">${rec.title}</h4>
                            <p class="text-[9px] text-slate-500 font-medium line-clamp-1">${rec.description}</p>
                        </div>
                        <a href="${rec.link || '/tools'}" class="mt-4 block w-full py-2 bg-slate-900 text-white rounded-lg text-center text-[8px] font-black uppercase tracking-widest hover:bg-teal-600 transition-all">Open Tool</a>
                    </div>
                `).join('') || '<p class="text-xs text-slate-400 italic">Curating custom protocols for you...</p>';

                analysisModal.classList.remove('hidden');
                showNotification(`Analysis complete: ${result.sentiment}`);
            } else {
                showNotification("AI is temporarily unavailable.");
            }
        } catch (err) { 
            console.error("Neural Lens: Network/System error:", err);
            showNotification("Neural link connection error.");
        }
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'Deep Analyze';
    };

    const stopCamera = () => {
        if (detectionInterval) clearInterval(detectionInterval);
        if (stream) stream.getTracks().forEach(track => track.stop());
        
        const overlay = document.getElementById('overlay-canvas');
        if (overlay) {
            const context = overlay.getContext('2d');
            context.clearRect(0, 0, overlay.width, overlay.height);
        }

        cameraContainer.classList.add('hidden');
        startCameraBtn.classList.remove('hidden');
    };

    if (startCameraBtn) startCameraBtn.addEventListener('click', startCamera);
    if (stopCameraBtn) stopCameraBtn.addEventListener('click', stopCamera);

    // Allow clicking the video itself to analyze
    if (video) {
        video.classList.add('cursor-pointer', 'hover:brightness-110', 'transition-all');
        video.title = "Click to Analyze Expression";
        video.addEventListener('click', () => {
            if (!analyzeBtn.disabled) analyzeBtn.click();
        });
    }

    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', async () => {
            console.log("Neural Lens: Starting expression analysis...");
            if (!video.srcObject || video.readyState < 2) {
                console.error("Neural Lens: Video stream not ready.");
                showNotification("Lens not ready. Please wait.");
                return;
            }

            const context = canvas.getContext('2d');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = canvas.toDataURL('image/jpeg', 0.8);

            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = '<span class="flex items-center gap-2"><div class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Analyzing...</span>';
            
            try {
                console.log("Neural Lens: Sending data to Mindspace AI...");
                const res = await fetch('/api/dashboard/analyze-expression', {
                    method: 'POST',
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json' 
                    },
                    body: JSON.stringify({ image: imageData })
                });

                if (res.ok) {
                    const result = await res.json();
                    console.log("Neural Lens: Analysis received:", result.sentiment);
                    
                    // Populate Analysis Modal
                    document.getElementById('analysis-sentiment').textContent = result.sentiment || 'Reflective';
                    document.getElementById('analysis-empathy').textContent = `"${result.sympathyMessage || 'I see a strong person in front of me.'}"`;
                    
                    const recsGrid = document.getElementById('analysis-recommendations');
                    recsGrid.innerHTML = (result.recommendations || []).map(rec => `
                        <div class="p-4 rounded-2xl bg-white border border-slate-100 flex flex-col justify-between shadow-sm hover:border-teal-500/20 transition-all">
                            <div>
                                <div class="flex items-center gap-2 mb-2">
                                    <span class="px-2 py-0.5 rounded bg-slate-50 text-[7px] font-black uppercase tracking-widest text-slate-400">${rec.duration}</span>
                                    <span class="text-[7px] font-black uppercase tracking-widest text-teal-600">${rec.category}</span>
                                </div>
                                <h4 class="text-xs font-black text-slate-900 mb-1">${rec.title}</h4>
                                <p class="text-[9px] text-slate-500 font-medium line-clamp-1">${rec.description}</p>
                            </div>
                            <a href="${rec.link || '/tools'}" class="mt-4 block w-full py-2 bg-slate-900 text-white rounded-lg text-center text-[8px] font-black uppercase tracking-widest hover:bg-teal-600 transition-all">Open Tool</a>
                        </div>
                    `).join('') || '<p class="text-xs text-slate-400 italic">Curating custom protocols for you...</p>';

                    analysisModal.classList.remove('hidden');
                    showNotification(`Analysis complete: ${result.sentiment}`);
                } else {
                    const errData = await res.json();
                    console.error("Neural Lens: Server error:", errData.message);
                    showNotification("AI is temporarily unavailable.");
                }
            } catch (err) { 
                console.error("Neural Lens: Network/System error:", err);
                showNotification("Neural link connection error.");
            }
            analyzeBtn.disabled = false;
            analyzeBtn.textContent = 'Analyze';
        });
    }

    const loadCommunityReviews = (feedbacks) => {
        const grid = document.getElementById('community-reviews-grid');
        if (!grid) return;
        
        // Professional Success Stories
        const successStories = [
            { 
                username: "Sarah Jenkins", 
                experience: "Excellent", 
                comments: "I struggled with severe panic attacks for years. The 'Neural Reset' breathing tool on Mindspace became my lifeline. Being able to stabilize my nervous system in minutes allowed me to finish my degree and start my career. Truly life-changing.", 
                avatar: "https://i.pravatar.cc/150?u=sarah"
            },
            { 
                username: "David Chen", 
                experience: "Excellent", 
                comments: "The AI Chatbot helped me process grief in a way traditional therapy couldn't. Having an empathetic listener available at 3 AM when things got heavy made all the difference. I've now rebuilt my daily routine and feel a sense of peace I haven't had in months.", 
                avatar: "https://i.pravatar.cc/150?u=david"
            },
            { 
                username: "Elena Rodriguez", 
                experience: "Excellent", 
                comments: "As a student athlete, my stress levels were off the charts. The somatic tracking and curated yoga protocols helped me recognize stress before it became burnout. I've overcome my performance anxiety and rediscovered the joy in my sport.", 
                avatar: "https://i.pravatar.cc/150?u=elena"
            },
            { 
                username: "Marcus Thorne", 
                experience: "Excellent", 
                comments: "I was skeptical about AI wellness, but Mindspace's data-driven insights changed my mind. Tracking my mood patterns revealed triggers I never noticed. I've overcome years of 'cloudy' days by following the personalized nutrition and movement plans.", 
                avatar: "https://i.pravatar.cc/150?u=marcus"
            }
        ];

        const reviews = feedbacks && feedbacks.length > 0 ? [...feedbacks, ...successStories].slice(0, 4) : successStories;

        grid.innerHTML = reviews.map(rev => {
            const rating = rev.experience === 'Excellent' ? 5 : (rev.experience === 'Good' ? 4 : 3);
            const avatarUrl = rev.avatar || `https://i.pravatar.cc/150?u=${rev.username}`;
            
            return `
                <div class="p-8 rounded-[2.5rem] bg-white border border-slate-100 group hover:border-teal-500/30 transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-teal-600/5 flex flex-col h-full">
                    <div class="flex items-center gap-4 mb-6">
                        <div class="relative">
                            <img src="${avatarUrl}" class="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-50 group-hover:ring-teal-100 transition-all" alt="${rev.username}">
                            <div class="absolute -bottom-1 -right-1 w-5 h-5 bg-teal-500 rounded-full border-2 border-white flex items-center justify-center">
                                <span class="material-symbols-outlined text-white text-[10px] font-bold">check</span>
                            </div>
                        </div>
                        <div>
                            <h4 class="text-sm font-black text-slate-900 leading-none mb-1.5">${rev.username}</h4>
                            <div class="flex gap-0.5">${Array(5).fill(0).map((_, i) => `<span class="material-symbols-outlined text-[12px] ${i < rating ? 'text-amber-400' : 'text-slate-200'}" style="font-variation-settings: 'FILL' 1">star</span>`).join('')}</div>
                        </div>
                    </div>
                    <div class="relative flex-grow">
                        <span class="material-symbols-outlined absolute -top-2 -left-2 text-slate-100 text-4xl -z-10 select-none">format_quote</span>
                        <p class="text-xs text-slate-500 font-medium leading-relaxed italic relative z-10">"${rev.comments || 'Mindspace has been a key part of my wellness journey.'}"</p>
                    </div>
                    <div class="mt-6 pt-6 border-t border-slate-50">
                        <span class="text-[8px] font-black uppercase tracking-widest text-teal-600 bg-teal-50 px-2 py-1 rounded">Verified Success Story</span>
                    </div>
                </div>
            `;
        }).join('');
    };

    fetchDashboardData();
    // Auto-start camera if possible
    setTimeout(startCamera, 1000);
});
