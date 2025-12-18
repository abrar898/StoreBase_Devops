'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { Cloud, Shield, Zap, Upload, Lock, Share2, HardDrive, Globe, ArrowRight, Check, ChevronRight } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import InteractiveBackground from '@/components/ui/InteractiveBackground';
import ThreeDCard from '@/components/ui/ThreeDCard';
import FloatingShapes from '@/components/ui/FloatingShapes';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Hero Animations
    const tl = gsap.timeline();
    tl.from('.hero-badge', { y: -20, opacity: 0, duration: 0.5 })
      .from('.hero-title', { y: 50, opacity: 0, duration: 0.8, stagger: 0.2 }, '-=0.3')
      .from('.hero-desc', { y: 20, opacity: 0, duration: 0.5 }, '-=0.5')
      .from('.hero-btns', { y: 20, opacity: 0, duration: 0.5 }, '-=0.3')
      .from('.hero-stats', { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.3')
      .from('.hero-card', { y: 100, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.5');

    // Features Section
    gsap.from('.feature-card', {
      scrollTrigger: {
        trigger: '#features',
        start: 'top 80%',
      },
      y: 50,
      duration: 0.6,
      stagger: 0.1,
    });

    // How It Works Section
    gsap.from('.step-card', {
      scrollTrigger: {
        trigger: '#how-it-works',
        start: 'top 70%',
      },
      x: -50,
      duration: 0.6,
      stagger: 0.2,
    });

    // Benefits Section
    gsap.from('.benefits-text', {
      scrollTrigger: {
        trigger: '#benefits',
        start: 'top 70%',
      },
      x: -50,
      duration: 0.8,
    });

    gsap.from('.benefits-card', {
      scrollTrigger: {
        trigger: '#benefits',
        start: 'top 70%',
      },
      x: 50,
      duration: 0.8,
    });
  }, { scope: containerRef });

  const features = [
    {
      icon: Cloud,
      title: 'Self-Hosted Storage',
      description: 'Your files stay on your server. Complete control over your data with no third-party dependencies.',
      color: '#6366f1'
    },
    {
      icon: Shield,
      title: 'Secure Access',
      description: 'JWT authentication, HTTPS encryption, and role-based access control for maximum security.',
      color: '#10b981'
    },
    {
      icon: Zap,
      title: 'Auto Processing',
      description: 'Automatic image compression and PDF text extraction for optimized storage and searchability.',
      color: '#f59e0b'
    },
    {
      icon: Share2,
      title: 'Easy Sharing',
      description: 'Generate secure, expiring share links to share files with anyone, anywhere.',
      color: '#8b5cf6'
    },
    {
      icon: Globe,
      title: 'Access Anywhere',
      description: 'Access your files from any device, anywhere in the world through a web interface.',
      color: '#ec4899'
    },
    {
      icon: HardDrive,
      title: 'Unlimited Storage',
      description: 'Limited only by your server capacity. No monthly fees or storage quotas.',
      color: '#14b8a6'
    }
  ];

  const stats = [
    { value: '100%', label: 'Data Privacy' },
    { value: '0', label: 'Monthly Fees' },
    { value: '∞', label: 'Storage Potential' },
    { value: '24/7', label: 'Availability' }
  ];

  return (
    <div ref={containerRef} className="min-h-screen w-full relative overflow-x-hidden" style={{ backgroundColor: 'rgb(15, 23, 42)' }}>
      <InteractiveBackground />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">StoreBase</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="btn-ghost hover:bg-white/5">
              Sign In
            </Link>
            <Link href="/auth/register" className="btn-primary hover:scale-105 transition-transform">
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden min-h-screen flex flex-col justify-center">
        <FloatingShapes />
        {/* Background Gradient */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
        </div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm text-indigo-400">Self-Hosted Cloud Storage Solution</span>
          </div>

          <h1 className="hero-title text-5xl md:text-8xl font-bold mb-6 tracking-tight">
            Your Files, <span className="gradient-text">Your Server</span>
          </h1>
          <h1 className="hero-title text-5xl md:text-8xl font-bold mb-8 tracking-tight text-white/90">
            Your Control
          </h1>

          <p className="hero-desc text-xl text-[rgb(var(--text-secondary))] max-w-3xl mx-auto mb-10 leading-relaxed">
            A powerful, self-hosted cloud storage system that gives you complete control over your data.
            Upload, manage, and share files from anywhere while keeping everything on your own infrastructure.
          </p>

          <div className="hero-btns flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/auth/register" className="btn-primary text-lg px-8 py-4 hover:scale-105 transition-transform shadow-lg shadow-indigo-500/25">
              <Upload className="w-5 h-5" />
              Start Uploading Free
            </Link>
            <Link href="#features" className="btn-secondary text-lg px-8 py-4 hover:scale-105 transition-transform backdrop-blur-md bg-white/5 border-white/10">
              Learn More
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mb-20">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="hero-stats text-center cursor-pointer hover:scale-110 transition-transform duration-300"
              >
                <div className="text-4xl font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-sm text-[rgb(var(--text-secondary))]">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* 3D Preview Card */}
          <div className="hero-card max-w-5xl mx-auto perspective-1000">
            <ThreeDCard className="w-full">
              <div className="glass-card p-1 rounded-2xl bg-gradient-to-b from-white/10 to-transparent border border-white/10 shadow-2xl shadow-indigo-500/20">
                <div className="bg-[rgb(var(--bg-dark))] rounded-xl overflow-hidden">
                  <div className="h-12 bg-black/20 border-b border-white/5 flex items-center px-4 gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                    <span className="ml-4 text-sm text-white/40 font-mono">dashboard.storebase.app</span>
                  </div>

                  <div className="p-8 grid grid-cols-3 gap-6">
                    {['Documents', 'Images', 'Videos'].map((folder, i) => (
                      <div key={i} className="aspect-square rounded-xl bg-white/5 border border-white/5 p-6 flex flex-col items-center justify-center gap-4 hover:bg-white/10 transition-colors cursor-pointer group">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <HardDrive className="w-8 h-8 text-indigo-400" />
                        </div>
                        <span className="text-lg font-medium text-white/90">{folder}</span>
                        <span className="text-sm text-white/50">{[42, 128, 64][i]} files</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ThreeDCard>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Everything You Need for
              <span className="gradient-text"> Private Cloud Storage</span>
            </h2>
            <p className="text-xl text-[rgb(var(--text-secondary))] max-w-2xl mx-auto">
              Built with modern technologies and designed for security, performance, and ease of use.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-card glass-card p-8 group cursor-pointer hover:-translate-y-2 transition-all duration-300 border border-white/5 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/10"
              >
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 group-hover:rotate-6"
                  style={{ backgroundColor: `${feature.color}15` }}
                >
                  <feature.icon className="w-8 h-8" style={{ color: feature.color }} />
                </div>
                <h3 className="text-2xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-[rgb(var(--text-secondary))] leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-32 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-950/10 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">How It Works</h2>
            <p className="text-xl text-[rgb(var(--text-secondary))]">
              Get started in minutes with these simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up with your email and create a secure password.' },
              { step: '02', title: 'Upload Files', desc: 'Drag and drop or select files to upload to your personal cloud.' },
              { step: '03', title: 'Access Anywhere', desc: 'View, download, and share your files from any device.' }
            ].map((item, index) => (
              <div key={index} className="step-card glass-card p-6 md:p-10 relative group cursor-pointer hover:-translate-y-2 transition-all duration-300 border border-white/5 hover:border-indigo-500/30">
                <div className="text-7xl font-bold text-white/5 mb-6 group-hover:text-indigo-500/20 transition-colors absolute top-4 right-4">{item.step}</div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-semibold mb-4">{item.title}</h3>
                  <p className="text-[rgb(var(--text-secondary))] leading-relaxed">{item.desc}</p>
                </div>
                {index < 2 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-20">
                    <ArrowRight className="w-8 h-8 text-indigo-500/40 animate-pulse" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="benefits-text">
              <h2 className="text-4xl md:text-5xl font-bold mb-8">
                Why Choose <span className="gradient-text">StoreBase</span>?
              </h2>
              <p className="text-xl text-[rgb(var(--text-secondary))] mb-10 leading-relaxed">
                Unlike traditional cloud services, StoreBase gives you complete ownership and control over your data.
                Experience the freedom of self-hosting without the complexity.
              </p>

              <div className="space-y-6">
                {[
                  'No subscription fees or hidden costs',
                  'Your data never leaves your server',
                  'Automatic file optimization and processing',
                  'Secure sharing with expiring links',
                  'Role-based access control',
                  'Full API access for integrations'
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-4 group cursor-pointer">
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Check className="w-5 h-5 text-green-500" />
                    </div>
                    <span className="text-lg group-hover:text-white transition-colors">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="benefits-card">
              <ThreeDCard>
                <div className="glass-card p-12 text-center border border-white/10 bg-gradient-to-br from-white/5 to-transparent">
                  <Lock className="w-24 h-24 mx-auto mb-8 text-indigo-500 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                  <h3 className="text-3xl font-bold mb-6">100% Private & Secure</h3>
                  <p className="text-[rgb(var(--text-secondary))] mb-10 text-lg leading-relaxed">
                    Your files are stored on your own server with enterprise-grade encryption.
                    No third party ever has access to your data.
                  </p>
                  <Link href="/auth/register" className="btn-primary text-lg px-10 py-4 hover:scale-105 transition-transform shadow-lg shadow-indigo-500/25">
                    Get Started Now
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              </ThreeDCard>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-600/5" />
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="gradient-border p-16 text-center backdrop-blur-xl bg-black/20">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              Ready to Take Control?
            </h2>
            <p className="text-xl text-[rgb(var(--text-secondary))] mb-10 max-w-2xl mx-auto">
              Join thousands of users who have switched to self-hosted cloud storage.
              Start your journey today.
            </p>
            <Link href="/auth/register" className="btn-primary text-xl px-12 py-5 hover:scale-105 transition-transform shadow-xl shadow-indigo-500/30">
              <Upload className="w-6 h-6" />
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5 bg-black/20 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">StoreBase</span>
          </div>

          <p className="text-sm text-[rgb(var(--text-secondary))]">
            © {new Date().getFullYear()} StoreBase. Self-Hosted Cloud Storage System.
          </p>

          <div className="flex items-center gap-8 text-sm text-[rgb(var(--text-secondary))]">
            <Link href="#" className="hover:text-white transition-colors hover:underline underline-offset-4">Privacy</Link>
            <Link href="#" className="hover:text-white transition-colors hover:underline underline-offset-4">Terms</Link>
            <Link href="#" className="hover:text-white transition-colors hover:underline underline-offset-4">Docs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
