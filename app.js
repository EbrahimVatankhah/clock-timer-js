 // Create alarm sound using Web Audio API
        let audioContext;
        let alarmSound;

        function initAudio() {
            if (!audioContext) {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
        }

        function playAlarmSound() {
            initAudio();
            
            // Create a beautiful chime sound
            const now = audioContext.currentTime;
            
            // Play three ascending notes
            const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5
            
            frequencies.forEach((freq, index) => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = freq;
                oscillator.type = 'sine';
                
                const startTime = now + (index * 0.3);
                gainNode.gain.setValueAtTime(0, startTime);
                gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.1);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 0.8);
            });
            
            // Add a final higher note
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 1046.50; // C6
                oscillator.type = 'sine';
                
                const startTime = audioContext.currentTime;
                gainNode.gain.setValueAtTime(0, startTime);
                gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.1);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 1.2);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 1.2);
            }, 900);
        }

        // Theme Toggle
        const body = document.body;
        const themeToggle = document.getElementById('themeToggle');
        const themeCircle = themeToggle.querySelector('.theme-toggle-circle');
        let isDark = false;

        themeToggle.addEventListener('click', () => {
            isDark = !isDark;
            if (isDark) {
                body.classList.remove('light-theme');
                body.classList.add('dark-theme');
                themeCircle.textContent = '🌙';
            } else {
                body.classList.remove('dark-theme');
                body.classList.add('light-theme');
                themeCircle.textContent = '☀️';
            }
        });

        // Current Clock
        function updateClock() {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit', 
                second: '2-digit',
                hour12: false 
            });
            const dateOptions = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            const dateString = now.toLocaleDateString('en-US', dateOptions);
            
            document.getElementById('currentTime').textContent = timeString;
            document.getElementById('currentDate').textContent = dateString;
        }

        // Countdown Timer
        let countdownInterval;
        let remainingTime = 0;
        let isPaused = false;

        function updateDisplay() {
            const days = Math.floor(remainingTime / (24 * 60 * 60));
            const hours = Math.floor((remainingTime % (24 * 60 * 60)) / (60 * 60));
            const minutes = Math.floor((remainingTime % (60 * 60)) / 60);
            const seconds = remainingTime % 60;

            document.getElementById('days').textContent = String(days).padStart(2, '0');
            document.getElementById('hours').textContent = String(hours).padStart(2, '0');
            document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
            document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
        }

        function startCountdown() {
            if (remainingTime === 0) {
                const hours = parseInt(document.getElementById('inputHours').value) || 0;
                const minutes = parseInt(document.getElementById('inputMinutes').value) || 0;
                const seconds = parseInt(document.getElementById('inputSeconds').value) || 0;
                
                remainingTime = hours * 3600 + minutes * 60 + seconds;
                
                if (remainingTime === 0) {
                    alert('Please enter a valid time!');
                    return;
                }
            }

            isPaused = false;
            document.getElementById('setupForm').classList.add('hidden');
            document.getElementById('controlButtons').classList.remove('hidden');
            document.getElementById('finishMessage').classList.add('hidden');

            countdownInterval = setInterval(() => {
                if (!isPaused && remainingTime > 0) {
                    remainingTime--;
                    updateDisplay();

                    if (remainingTime === 0) {
                        clearInterval(countdownInterval);
                        showFinishMessage();
                    }
                }
            }, 1000);

            updateDisplay();
        }

        function pauseCountdown() {
            isPaused = !isPaused;
            document.getElementById('pauseBtn').innerHTML = isPaused ? '▶ RESUME' : '⏸ PAUSE';
        }

        function cancelCountdown() {
            if (confirm('Are you sure you want to cancel the timer?')) {
                clearInterval(countdownInterval);
                countdownInterval = null;
                remainingTime = 0;
                isPaused = false;
                updateDisplay();
                document.getElementById('setupForm').classList.remove('hidden');
                document.getElementById('controlButtons').classList.add('hidden');
                document.getElementById('pauseBtn').innerHTML = '⏸ PAUSE';
                document.getElementById('finishMessage').classList.add('hidden');
            }
        }

        function resetCountdown() {
            if (countdownInterval) {
                clearInterval(countdownInterval);
                countdownInterval = null;
            }
            remainingTime = 0;
            isPaused = false;
            updateDisplay();
            document.getElementById('setupForm').classList.remove('hidden');
            document.getElementById('controlButtons').classList.add('hidden');
            document.getElementById('pauseBtn').innerHTML = '⏸ PAUSE';
            document.getElementById('finishMessage').classList.add('hidden');
        }

        function resetRunningCountdown() {
            if (confirm('Are you sure you want to reset the timer?')) {
                const hours = parseInt(document.getElementById('inputHours').value) || 0;
                const minutes = parseInt(document.getElementById('inputMinutes').value) || 0;
                const seconds = parseInt(document.getElementById('inputSeconds').value) || 0;
                
                remainingTime = hours * 3600 + minutes * 60 + seconds;
                
                if (remainingTime === 0) {
                    alert('Please enter a valid time!');
                    return;
                }
                
                isPaused = false;
                document.getElementById('pauseBtn').innerHTML = '⏸ PAUSE';
                updateDisplay();
            }
        }

        function showFinishMessage() {
            document.getElementById('controlButtons').classList.add('hidden');
            document.getElementById('finishMessage').classList.remove('hidden');
            
            // Play beautiful alarm sound
            playAlarmSound();
            
            // Repeat alarm sound 3 times with delay
            setTimeout(() => playAlarmSound(), 1500);
            setTimeout(() => playAlarmSound(), 3000);
            
            // Browser notification
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('⏰ Timer Finished!', {
                    body: "Time's up! Your countdown has finished.",
                    icon: '⏰',
                    requireInteraction: true
                });
            }
        }

        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

        // Initialize
        updateClock();
        setInterval(updateClock, 1000);
        updateDisplay();
        
        // Initialize audio context on first user interaction
        document.addEventListener('click', initAudio, { once: true });

        // Event Listeners - Added at the end to ensure DOM is loaded
        window.addEventListener('DOMContentLoaded', function() {
            document.getElementById('startBtn').addEventListener('click', startCountdown);
            document.getElementById('pauseBtn').addEventListener('click', pauseCountdown);
            document.getElementById('resetBtn').addEventListener('click', resetCountdown);
            document.getElementById('cancelBtn').addEventListener('click', cancelCountdown);
            document.getElementById('resetRunningBtn').addEventListener('click', resetRunningCountdown);
            document.getElementById('newTimerBtn').addEventListener('click', resetCountdown);

            // Allow Enter key to start timer
            document.getElementById('inputHours').addEventListener('keypress', (e) => {
                if (e.key === 'Enter') startCountdown();
            });
            document.getElementById('inputMinutes').addEventListener('keypress', (e) => {
                if (e.key === 'Enter') startCountdown();
            });
            document.getElementById('inputSeconds').addEventListener('keypress', (e) => {
                if (e.key === 'Enter') startCountdown();
            });
        });