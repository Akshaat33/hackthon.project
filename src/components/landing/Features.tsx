// ── Landing Page Features Section ──

"use client";

import {
  Route,
  Fuel,
  Map,
  BarChart3,
  Star,
  TrafficCone,
} from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const features = [
  {
    icon: Route,
    title: "Route Optimization",
    description:
      "AI-powered nearest-neighbor algorithm finds the shortest path across all your delivery stops.",
    color: "from-blue-500/20 to-indigo-500/20",
    iconColor: "text-blue-500",
  },
  {
    icon: Fuel,
    title: "Fuel Savings",
    description:
      "Calculate exact fuel consumption and costs. See real savings compared to unoptimized routes.",
    color: "from-emerald-500/20 to-green-500/20",
    iconColor: "text-emerald-500",
  },
  {
    icon: Map,
    title: "Interactive Maps",
    description:
      "Visualize your optimized route on an interactive map with numbered markers and polylines.",
    color: "from-violet-500/20 to-purple-500/20",
    iconColor: "text-violet-500",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Compare optimized vs original routes with charts showing distance, time, and cost metrics.",
    color: "from-orange-500/20 to-amber-500/20",
    iconColor: "text-orange-500",
  },
  {
    icon: Star,
    title: "Priority Delivery",
    description:
      "Mark high-priority stops to ensure they get visited first in the optimized sequence.",
    color: "from-yellow-500/20 to-amber-500/20",
    iconColor: "text-yellow-500",
  },
  {
    icon: TrafficCone,
    title: "Traffic Aware",
    description:
      "Factor in real-time traffic conditions for more accurate time estimates and routing.",
    color: "from-rose-500/20 to-red-500/20",
    iconColor: "text-rose-500",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export function Features() {
  return (
    <section id="features" className="relative py-24 px-4 md:px-6">
      <div className="container mx-auto max-w-6xl">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Everything You Need to{" "}
            <span className="text-gradient">Optimize Delivery</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground text-lg">
            Powerful features designed for delivery companies who want to cut costs
            and deliver faster.
          </p>
        </motion.div>

        {/* Feature cards grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div key={feature.title} variants={item}>
              <Card className="group relative h-full overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1">
                {/* Gradient accent top */}
                <div
                  className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${feature.color} opacity-0 transition-opacity group-hover:opacity-100`}
                />
                <CardHeader className="space-y-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <feature.icon className={`h-6 w-6 ${feature.iconColor}`} />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
