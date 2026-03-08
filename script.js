// Navbar scroll effect
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Scroll Reveal Animation Functionality
function revealElements() {
    const reveals = document.querySelectorAll('.reveal');

    for (let i = 0; i < reveals.length; i++) {
        const windowHeight = window.innerHeight;
        const elementTop = reveals[i].getBoundingClientRect().top;
        const elementVisible = 100; // Trigger threshold

        if (elementTop < windowHeight - elementVisible) {
            reveals[i].classList.add('active');
        }
    }
}

// Attach event listener
window.addEventListener('scroll', revealElements);

// Trigger initial reveal calculation on load
document.addEventListener('DOMContentLoaded', revealElements);

// Canvas Particle Network Background
const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrameId;

function initCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = [];
    const numParticles = Math.min(100, Math.floor((window.innerWidth * window.innerHeight) / 10000));

    for (let i = 0; i < numParticles; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 1.5 + 0.5
        });
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update and draw particles
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();
    });

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 120) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 - distance / 800})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }

    animationFrameId = requestAnimationFrame(animateParticles);
}

// Initialize on load
if (canvas) {
    initCanvas();
    animateParticles();
    window.addEventListener('resize', initCanvas);
}

// Scroll Text Reveal Setup
const scrollText = document.getElementById('scroll-text');
const summarySection = document.getElementById('summary');

if (scrollText && summarySection) {
    const text = scrollText.innerText;
    scrollText.innerHTML = '';

    // Split the text into words and spaces to preserve normal line breaking
    const tokens = text.match(/\S+|\s+/g) || [];
    tokens.forEach(token => {
        if (token.trim() === '') {
            // Add spaces as normal text nodes
            scrollText.appendChild(document.createTextNode(token));
        } else {
            // Wrap words to keep them together
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';

            // Wrap each letter in the word to track them individually
            token.split('').forEach(char => {
                const charSpan = document.createElement('span');
                charSpan.innerText = char;
                charSpan.className = 'reveal-char';
                wordSpan.appendChild(charSpan);
            });
            scrollText.appendChild(wordSpan);
        }
    });

    const spans = scrollText.querySelectorAll('.reveal-char');

    // Handle scroll scrub effect
    window.addEventListener('scroll', () => {
        const rect = summarySection.getBoundingClientRect();

        // Target scroll limits: start when the section's text starts becoming visible
        // (Since the text is centered in a 100vh container, it appears when rect.top is around window.innerHeight * 0.6)
        const startOffset = window.innerHeight * 0.75;
        const scrollDistance = rect.height;
        const scrolled = startOffset - rect.top;

        if (scrolled >= 0 && scrolled <= scrollDistance) {
            // Map the progress to cover the sticky scroll duration perfectly
            let progress = scrolled / (scrollDistance * 0.8);
            progress = Math.max(0, Math.min(1, progress));

            const exactProgress = progress * spans.length;

            spans.forEach((span, index) => {
                const floor = Math.floor(exactProgress);
                if (index < floor) {
                    span.style.setProperty('--fill', '100%');
                } else if (index === floor) {
                    const frac = (exactProgress - index) * 100;
                    span.style.setProperty('--fill', `${frac}%`);
                } else {
                    span.style.setProperty('--fill', '0%');
                }
            });
        } else if (scrolled < 0) {
            // Above section, turn everything off
            spans.forEach(span => {
                span.style.setProperty('--fill', '0%');
            });
        } else if (scrolled > scrollDistance) {
            // Below section, turn everything on
            spans.forEach(span => {
                span.style.setProperty('--fill', '100%');
            });
        }
    });

    // Run once on load to establish correct state
    window.dispatchEvent(new Event('scroll'));
}
