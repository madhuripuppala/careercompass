
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Briefcase, Mail, MessageSquare, Users, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Icons } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { AuthProvider } from '@/context/auth-context';

const featureVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.5
    }
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut"
    }
  }
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <motion.div 
    className="rounded-lg border bg-card p-6 text-center shadow-sm transition-shadow duration-300 hover:shadow-lg"
    variants={featureVariants}
    whileHover={{ scale: 1.05, y: -5 }}
    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
  >
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
      {icon}
    </div>
    <h3 className="text-xl font-bold">{title}</h3>
    <p className="mt-2 text-muted-foreground">{description}</p>
  </motion.div>
);

export default function LandingPage() {
  return (
    <AuthProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
            <header className="sticky top-0 z-10 flex h-[57px] items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-xl font-semibold tracking-tight">Career Compass</h1>
            </header>
            <main>
                {/* Hero Section */}
                <section className="container grid place-items-center gap-6 pb-8 pt-6 text-center md:py-10">
                <motion.div 
                    className="flex max-w-[980px] flex-col items-center gap-4"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <h1 className="text-3xl font-extrabold leading-tight tracking-tighter md:text-5xl lg:text-6xl">
                    Navigate Your Career Path <br className="hidden sm:inline" />
                    with AI-Powered Guidance
                    </h1>
                    <p className="max-w-[700px] text-lg text-muted-foreground">
                    Career Compass is your personal AI mentor, helping you discover inspirational careers, create personalized roadmaps, and connect with a community of peers.
                    </p>
                </motion.div>
                <motion.div 
                    className="flex gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                >
                    <Button asChild size="lg">
                    <Link href="/feed">Get Started</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                    <Link href="/quiz">Find Your Career</Link>
                    </Button>
                </motion.div>
                </section>

                {/* Features Section */}
                <motion.section 
                  className="bg-muted/50"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ staggerChildren: 0.2 }}
                >
                    <div className="container space-y-6 py-8 md:py-12 lg:py-24">
                        <div className="mx-auto flex max-w-3xl flex-col items-center space-y-4 text-center">
                            <h2 className="text-3xl font-bold leading-[1.1] sm:text-3xl md:text-5xl">Features</h2>
                            <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
                            Everything you need to confidently start your professional journey.
                            </p>
                        </div>
                        <div className="mx-auto grid justify-center gap-4 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-3">
                            <FeatureCard 
                            icon={<Wand2 />} 
                            title="AI-Powered Inspiration"
                            description="Discover real-world professionals and career paths tailored to your interests and skills through our interactive quiz."
                            />
                            <FeatureCard 
                            icon={<ArrowRight />} 
                            title="Personalized Roadmaps"
                            description="Get a step-by-step action plan for any career milestone, complete with curated learning resources."
                            />
                            <FeatureCard 
                            icon={<Briefcase />} 
                            title="Career Simulations"
                            description="Experience a 'Day in the Life' of your dream job through interactive, AI-driven workplace scenarios."
                            />
                            <FeatureCard 
                            icon={<Users />} 
                            title="Community Feed"
                            description="Share your milestones, celebrate achievements, and get support from a community of ambitious peers."
                            />
                            <FeatureCard 
                            icon={<Users />} 
                            title="Study Rooms"
                            description="Collaborate in real-time with peers in virtual study rooms designed for interview prep and project work."
                            />
                            <FeatureCard 
                            icon={<ArrowRight />} 
                            title="And More..."
                            description="From deep-dive task plans to professional meetups, we've got you covered."
                            />
                        </div>
                    </div>
                </motion.section>

                {/* About Us Section */}
                <motion.section
                className="bg-muted/50"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.5 }}
                variants={sectionVariants}
                >
                    <div className="container py-8 md:py-12 lg:py-24">
                        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
                            <h2 className="text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">About Career Compass</h2>
                            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                            We believe every student deserves a clear path to a fulfilling career. Career Compass was born from the idea that career guidance should be personal, accessible, and inspiring. By leveraging the power of AI, we provide tools that demystify professional journeys and empower you to take confident next steps.
                            </p>
                        </div>
                    </div>
                </motion.section>

                {/* Contact Us Section */}
                <motion.section
                    className="container py-8 md:py-12 lg:py-24"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={sectionVariants}
                >
                    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold">Contact Us</h2>
                            <p className="text-muted-foreground">
                                Have a question, a partnership proposal, or just want to say hello? We'd love to hear from you. Fill out the form, and our team will get back to you as soon as possible.
                            </p>
                        </div>
                        <form className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="contact-name">Name</Label>
                                <Input id="contact-name" placeholder="Your Name" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contact-email">Email</Label>
                                <Input id="contact-email" type="email" placeholder="your@email.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contact-message">Message</Label>
                                <Textarea id="contact-message" placeholder="Your message..." />
                            </div>
                            <Button type="submit" className="w-full">
                                <Mail className="mr-2 h-4 w-4" /> Send Message
                            </Button>
                        </form>
                    </div>
                </motion.section>

                {/* Feedback Section */}
                <motion.section
                    className="bg-muted/50 py-8 md:py-12 lg:py-24"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={sectionVariants}
                >
                    <div className="container mx-auto max-w-3xl space-y-6">
                        <div className="text-center">
                            <h2 className="inline-flex items-center gap-2 text-3xl font-bold">
                                <MessageSquare className="h-8 w-8 text-primary" />
                                Share Your Feedback
                            </h2>
                            <p className="mt-2 text-muted-foreground">Help us improve Career Compass. Your insights are valuable.</p>
                        </div>
                        <Card>
                            <CardContent className="p-6">
                                <form className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="feedback-name">Name</Label>
                                        <Input id="feedback-name" placeholder="Your Name (Optional)" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="feedback-category">Category</Label>
                                        <select id="feedback-category" className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                                            <option>General Feedback</option>
                                            <option>Bug Report</option>
                                            <option>Feature Request</option>
                                            <option>UI/UX Suggestion</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="feedback-message">Feedback</Label>
                                        <Textarea id="feedback-message" placeholder="Your detailed feedback..." />
                                    </div>
                                    <Button type="submit" className="w-full">
                                        Submit Feedback
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </motion.section>

            </main>

            {/* Footer */}
            <footer className="border-t py-6 md:px-8 md:py-0">
                <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
                    <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                        Built with Next.js, Firebase, and Google AI.
                    </p>
                </div>
            </footer>
        </SidebarInset>
      </SidebarProvider>
    </AuthProvider>
  );
}
