'use client';

import { useEffect, useRef } from 'react';

export default function InteractiveBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let particles: Particle[] = [];
        let mouse = { x: width / 2, y: height / 2, radius: 250 };

        canvas.width = width;
        canvas.height = height;

        class Particle {
            x: number;
            y: number;
            size: number;
            baseX: number;
            baseY: number;
            density: number;
            color: string;
            z: number;

            constructor(x: number, y: number) {
                this.x = x;
                this.y = y;
                this.baseX = x;
                this.baseY = y;
                this.z = Math.random() * 2 + 0.5; // Depth for parallax
                this.size = Math.random() * 2.5; // Slightly larger stars
                this.density = (Math.random() * 15) + 5; // Stronger attraction
                this.color = `rgba(255, 255, 255, ${Math.random() * 0.6 + 0.2})`;
            }

            draw() {
                if (!ctx) return;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();

                // Add a subtle glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
            }

            update(scrollY: number) {
                // Parallax effect based on scroll
                // Particles with higher Z move faster
                const parallaxY = scrollY * 0.1 * this.z;

                // Mouse interaction
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;

                // Attraction force
                const maxDistance = mouse.radius;
                let force = (maxDistance - distance) / maxDistance;

                if (force < 0) force = 0;

                // Easing attraction
                let directionX = forceDirectionX * force * this.density;
                let directionY = forceDirectionY * force * this.density;

                if (distance < mouse.radius) {
                    // Attract towards mouse
                    this.x += directionX * 0.35; // Smooth attraction
                    this.y += directionY * 0.35;
                } else {
                    // Return to base position (adjusted for scroll)
                    const targetX = this.baseX;
                    const targetY = this.baseY - parallaxY; // Move up as we scroll down

                    const dx = this.x - targetX;
                    const dy = this.y - targetY;

                    this.x -= dx * 0.05;
                    this.y -= dy * 0.05;
                }
            }
        }

        function init() {
            particles = [];
            // Significantly increased particle count
            const particleCount = Math.floor((width * height) / 1500);

            for (let i = 0; i < particleCount; i++) {
                let x = Math.random() * width;
                let y = Math.random() * height * 1.5; // Extend beyond height for scroll
                particles.push(new Particle(x, y));
            }
        }

        let animationFrameId: number;
        function animate() {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);

            const scrollY = window.scrollY;

            for (let i = 0; i < particles.length; i++) {
                particles[i].draw();
                particles[i].update(scrollY);
            }
            animationFrameId = requestAnimationFrame(animate);
        }

        init();
        animate();

        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            init();
        };

        const handleMouseMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
            style={{ background: 'transparent' }}
        />
    );
}
