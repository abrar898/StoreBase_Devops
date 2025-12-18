'use client';

import { motion } from 'framer-motion';

export default function FloatingShapes() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 h-full w-full">
            {/* Floating Cube */}
            <motion.div
                className="absolute top-[15%] left-[5%] w-24 h-24 border border-indigo-500/20 rounded-2xl bg-gradient-to-br from-indigo-500/5 to-transparent backdrop-blur-sm"
                animate={{
                    y: [0, -30, 0],
                    rotate: [0, 180, 360],
                    scale: [1, 1.1, 1],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "linear"
                }}
            />

            {/* Floating Pyramid (Triangle) */}
            <motion.div
                className="absolute top-[25%] right-[10%] w-0 h-0 border-l-[40px] border-r-[40px] border-b-[70px] border-l-transparent border-r-transparent border-b-purple-500/10 backdrop-blur-sm"
                animate={{
                    y: [0, 40, 0],
                    rotate: [0, -360],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear"
                }}
            />

            {/* Floating Sphere */}
            <motion.div
                className="absolute bottom-[20%] left-[15%] w-40 h-40 rounded-full border border-pink-500/20 bg-gradient-to-tr from-pink-500/5 to-transparent backdrop-blur-sm"
                animate={{
                    x: [0, 30, 0],
                    y: [0, -20, 0],
                    scale: [1, 1.05, 1],
                }}
                transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            {/* Floating Donut (Ring) */}
            <motion.div
                className="absolute bottom-[30%] right-[20%] w-32 h-32 rounded-full border-4 border-cyan-500/10"
                animate={{
                    rotateX: [0, 180, 360],
                    rotateY: [0, 180, 360],
                }}
                transition={{
                    duration: 25,
                    repeat: Infinity,
                    ease: "linear"
                }}
            />
        </div>
    );
}
