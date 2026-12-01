function eyeWorkout() {
    const make = (name, desc, seconds, kind, icon, steps) => ({ name, desc, seconds, kind, icon, steps });
    const seq = (names, points, n, duration) => Array.from({ length: n }, (_, i) => [names[i % names.length], ...points[i % points.length], duration]);
    const diag1 = seq(['Look top left', 'Look bottom right'], [[22, 22], [78, 78]], 6, 3), diag2 = seq(['Look top right', 'Look bottom left'], [[78, 22], [22, 78]], 6, 3);
    const rect = (reverse) => seq(reverse ? ['Look top left', 'Look bottom left', 'Look bottom right', 'Look top right'] : ['Look bottom left', 'Look top left', 'Look top right', 'Look bottom right'], reverse ? [[22, 22], [22, 78], [78, 78], [78, 22]] : [[22, 78], [22, 22], [78, 22], [78, 78]], 13, 2);
    const circle = (reverse) => seq(reverse ? ['Look up', 'Look left', 'Look down', 'Look right'] : ['Look up', 'Look right', 'Look down', 'Look left'], reverse ? [[50, 20], [20, 50], [50, 80], [80, 50]] : [[50, 20], [80, 50], [50, 80], [20, 50]], 13, 2);
    const build = (name, desc, kind, icon, steps) => make(name, desc, steps.reduce((s, x) => s + x[3], 0), kind, icon, steps);
    const blink = build('Quick blinking', 'Blink quickly without squeezing your eyelids.', 'blink', '◉', [['Blink quickly', 50, 50, 5]]);
    const exercises = [
        build('Palming', 'Rub your palms together to warm them, then cup them over your eyes without pressure.', 'rest', '◡', [['Rub your palms together to warm them', 50, 50, 6], ['Cover your eyes with your warm palms. Do not press on your eyes.', 50, 50, 4], ['Relax with your warm palms over your eyes for fifteen seconds', 50, 50, 15]]),
        build('Up & down', 'Keep your head still and move only your eyes.', 'move', '↕', seq(['Look up', 'Look down'], [[50, 20], [50, 80]], 6, 3)),
        build('Left & right', 'Move your gaze horizontally within a comfortable range.', 'move', '↔', seq(['Look left', 'Look right'], [[20, 50], [80, 50]], 6, 3)),
        build('Diagonal gaze', 'Look toward opposite corners, keeping your head still.', 'move', '⤢', [...diag1, ...blink.steps, ...diag2]),
        build('Rectangle', 'Trace a rectangle in both directions.', 'move', '□', [...rect(false), ...blink.steps, ...rect(true)]),
        build('Eye circles', 'Move your eyes around an imaginary clock in both directions.', 'move', '○', [...circle(false), ...blink.steps, ...circle(true)]),
        build('Moving focus', 'Focus on the tip of your index finger as you move it slowly back and forth.', 'focus', '◎', [['Focus on the tip of your index finger', 50, 50, 3], ['Move it back and forth slowly', 50, 50, 6], ...seq(['Move your finger farther away', 'Move your finger closer'], [[50, 50]], 6, 3)]),
        build('Near & far focus', 'Alternate between your index finger and a distant object.', 'focus', '◌', seq(['Focus on the tip of your index finger', 'Focus on something far away'], [[50, 50]], 6, 3))
    ];
    return { exercises, queue: [], index: 0, remaining: 0, screen: 'home', paused: false, sound: true, timer: null, completed: 0, cue: '', point: [50, 50], lastCue: '', init() { try {
            this.completed = Number(localStorage.getItem('eye-workout-count')) || 0;
        }
        catch { } }, get total() { return exercises.reduce((s, e) => s + e.seconds, 0) + (exercises.length - 1) * blink.seconds; }, get current() { return this.queue[this.index] || exercises[0]; }, format(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, speak(t) { if (this.sound && window.speechSynthesis) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(t);
            u.lang = 'en-US';
            u.rate = 1.05;
            speechSynthesis.speak(u);
        } }, start(i) { this.queue = i === undefined ? exercises.flatMap((e, j) => j === exercises.length - 1 ? [e] : [e, blink]) : [exercises[i]]; this.index = 0; this.screen = 'run'; this.redo(); }, update() { let e = this.current, elapsed = e.seconds - this.remaining, n = 0; while (n < e.steps.length - 1 && elapsed >= e.steps[n][3]) {
            elapsed -= e.steps[n][3];
            n++;
        } let [cue, x, y] = e.steps[n]; this.cue = cue; this.point = [x, y]; if (n !== this.lastCue) {
            this.lastCue = n;
            this.speak(cue);
        } }, stop() { clearInterval(this.timer); this.timer = null; if (window.speechSynthesis)
            speechSynthesis.cancel(); }, run() { this.timer = setInterval(() => { if (this.paused)
            return; this.remaining--; if (this.remaining <= 0)
            this.next();
        else
            this.update(); }, 1000); }, redo() { this.stop(); this.remaining = this.current.seconds; this.paused = false; this.lastCue = -1; this.update(); this.run(); }, toggle() { this.paused = !this.paused; if (this.paused && window.speechSynthesis)
            speechSynthesis.cancel(); if (!this.paused)
            this.speak(this.cue); }, next() { this.stop(); if (this.index + 1 < this.queue.length) {
            this.index++;
            this.redo();
        }
        else {
            this.screen = 'done';
            this.completed++;
            try {
                localStorage.setItem('eye-workout-count', this.completed);
            }
            catch { }
            this.speak('Workout complete');
        } }, quit() { this.stop(); this.screen = 'home'; }, keys(e) { if (e.target.closest('button,input,textarea,a') || e.repeat)
            return; if (e.code === 'Space') {
            e.preventDefault();
            if (this.screen === 'home')
                this.start();
            else if (this.screen === 'run')
                this.toggle();
        } if (this.screen === 'run') {
            if (e.key === 'ArrowLeft')
                this.redo();
            if (e.key === 'ArrowRight')
                this.next();
            if (e.key === 'Escape')
                this.quit();
        } } };
}
window.eyeWorkout = eyeWorkout;
