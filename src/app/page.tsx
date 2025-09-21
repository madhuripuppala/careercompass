
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Briefcase, Mail, MessageSquare, Users, Wand2, Loader2, Twitter, Github, Linkedin } from 'lucide-react';
import { motion } from 'framer-motion';
import { Icons } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import Image from 'next/image';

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
    const { toast } = useToast();
    const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
    const [feedbackForm, setFeedbackForm] = useState({ name: '', category: 'General Feedback', message: '' });
    const [isContactLoading, setIsContactLoading] = useState(false);
    const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);

    const handleContactChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setContactForm({ ...contactForm, [e.target.id]: e.target.value });
    };

    const handleFeedbackChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFeedbackForm({ ...feedbackForm, [e.target.id.replace('feedback-', '')]: e.target.value });
    };
    
    const handleFeedbackCategoryChange = (value: string) => {
        setFeedbackForm({ ...feedbackForm, category: value });
    };

    const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsContactLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsContactLoading(false);
            toast({
                title: 'Message Sent!',
                description: "Thanks for reaching out. We'll get back to you shortly.",
            });
            setContactForm({ name: '', email: '', message: '' });
        }, 1500);
    };

    const handleFeedbackSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsFeedbackLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsFeedbackLoading(false);
            toast({
                title: 'Feedback Submitted!',
                description: "Thank you for helping us improve Career Compass.",
            });
            setFeedbackForm({ name: '', category: 'General Feedback', message: '' });
        }, 1500);
    };


  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
            <div className="container flex h-14 items-center">
              <SidebarTrigger className="mr-2" />
              <div className="flex items-center gap-2.5">
                <Link href="/" className="flex items-center gap-2.5">
                    <Icons.logo className="h-7 w-7 text-primary" />
                    <span className="text-lg font-semibold tracking-tight text-primary">
                        Career Compass
                    </span>
                </Link>
              </div>
              <nav className="ml-auto flex items-center gap-4">
                <Button asChild>
                    <Link href="/quiz">Get Started</Link>
                </Button>
              </nav>
            </div>
          </header>
          <main className="flex-1">
              {/* Hero Section */}
              <section className="container grid grid-cols-1 items-center gap-8 pb-8 pt-6 md:grid-cols-2 md:py-10">
                <motion.div 
                    className="flex max-w-[980px] flex-col items-start gap-4"
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <h1 className="text-3xl font-extrabold leading-tight tracking-tighter md:text-5xl lg:text-6xl">
                    Navigate Your Career Path <br className="hidden sm:inline" />
                    with AI-Powered Guidance
                    </h1>
                    <p className="max-w-[700px] text-lg text-muted-foreground">
                    Career Compass is your personal AI mentor, helping you discover inspirational careers, create personalized roadmaps, and connect with a community of peers.
                    </p>
                    <div className="flex gap-4">
                      <Button asChild size="lg">
                        <Link href="/quiz">Get Started</Link>
                      </Button>
                      <Button asChild variant="outline" size="lg">
                        <Link href="/careers">Explore Careers</Link>
                      </Button>
                    </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7 }}
                >
                    <Image 
                      src="https://placehold.co/800x600/E2E8F0/64748B/png?text=AI-Powered\nGuidance"
                      width={800}
                      height={600}
                      alt="AI-Powered Guidance"
                      className="rounded-xl shadow-2xl"
                      priority
                    />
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
              className="bg-background"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={sectionVariants}
              >
                  <div className="container grid grid-cols-1 md:grid-cols-2 items-center gap-12 py-8 md:py-12 lg:py-24">
                       <div className="order-2 md:order-1">
                          <h2 className="text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">About Career Compass</h2>
                          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                          We believe every student deserves a clear path to a fulfilling career. Career Compass was born from the idea that career guidance should be personal, accessible, and inspiring. By leveraging the power of AI, we provide tools that demystify professional journeys and empower you to take confident next steps.
                          </p>
                      </div>
                       <div className="order-1 md:order-2">
                          <Image
                            src="https://placehold.co/600x400/E2E8F0/64748B/png?text=About\nCareer+Compass"
                            width={600}
                            height={400}
                            alt="About Career Compass"
                            className="rounded-xl shadow-xl"
                          />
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
                  <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2">
                      <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <MessageSquare className="h-8 w-8 text-primary" />
                            <h2 className="text-3xl font-bold">Contact Us</h2>
                          </div>
                          <p className="text-muted-foreground">
                              Have a question, a partnership proposal, or just want to say hello? We'd love to hear from you. Fill out the form, and our team will get back to you as soon as possible.
                          </p>
                           <Image
                              src="https://placehold.co/600x400/E2E8F0/64748B/png?text=Contact+Us"
                              width={600}
                              height={400}
                              alt="Contact Us"
                              className="rounded-xl shadow-xl"
                          />
                      </div>
                      <Card>
                          <CardHeader>
                              <CardTitle>Send us a Message</CardTitle>
                          </CardHeader>
                          <CardContent>
                              <form className="space-y-4" onSubmit={handleContactSubmit}>
                                  <div className="space-y-2">
                                      <Label htmlFor="name">Name</Label>
                                      <Input id="name" placeholder="Your Name" value={contactForm.name} onChange={handleContactChange} disabled={isContactLoading} required />
                                  </div>
                                  <div className="space-y-2">
                                      <Label htmlFor="email">Email</Label>
                                      <Input id="email" type="email" placeholder="your@email.com" value={contactForm.email} onChange={handleContactChange} disabled={isContactLoading} required />
                                  </div>
                                  <div className="space-y-2">
                                      <Label htmlFor="message">Message</Label>
                                      <Textarea id="message" placeholder="Your message..." value={contactForm.message} onChange={handleContactChange} disabled={isContactLoading} required />
                                  </div>
                                  <Button type="submit" className="w-full" disabled={isContactLoading}>
                                      {isContactLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                                      {isContactLoading ? 'Sending...' : 'Send Message'}
                                  </Button>
                              </form>
                          </CardContent>
                      </Card>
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
                  <div className="container mx-auto max-w-4xl space-y-6 text-center">
                      <h2 className="text-3xl font-bold">Share Your Feedback</h2>
                      <p className="max-w-2xl mx-auto text-muted-foreground">
                          Help us improve Career Compass. Your insights are valuable to us, and we read every piece of feedback submitted.
                      </p>
                      <Image
                          src="https://placehold.co/400x267/E2E8F0/64748B/png?text=Share+Feedback"
                          width={400}
                          height={267}
                          alt="Suggestion box with feedback cards"
                          className="rounded-xl shadow-xl mx-auto my-6"
                      />
                      <Card className="max-w-2xl mx-auto text-left">
                           <CardHeader>
                              <CardTitle>Submit Feedback Form</CardTitle>
                              <CardDescription>Let us know what you think.</CardDescription>
                          </CardHeader>
                          <CardContent className="p-6 pt-0">
                              <form className="space-y-4" onSubmit={handleFeedbackSubmit}>
                                  <div className="space-y-2">
                                      <Label htmlFor="feedback-name">Name</Label>
                                      <Input id="feedback-name" placeholder="Your Name (Optional)" value={feedbackForm.name} onChange={handleFeedbackChange} disabled={isFeedbackLoading} />
                                  </div>
                                  <div className="space-y-2">
                                      <Label htmlFor="feedback-category">Category</Label>
                                      <Select onValueChange={handleFeedbackCategoryChange} value={feedbackForm.category} disabled={isFeedbackLoading}>
                                          <SelectTrigger id="feedback-category">
                                              <SelectValue placeholder="Select a category" />
                                          </SelectTrigger>
                                          <SelectContent>
                                              <SelectItem value="General Feedback">General Feedback</SelectItem>
                                              <SelectItem value="Bug Report">Bug Report</SelectItem>
                                              <SelectItem value="Feature Request">Feature Request</SelectItem>
                                              <SelectItem value="UI/UX Suggestion">UI/UX Suggestion</SelectItem>
                                          </SelectContent>
                                      </Select>
                                  </div>
                                  <div className="space-y-2">
                                      <Label htmlFor="feedback-message">Feedback</Label>
                                      <Textarea id="feedback-message" placeholder="Your detailed feedback..." value={feedbackForm.message} onChange={handleFeedbackChange} disabled={isFeedbackLoading} required />
                                  </div>
                                  <Button type="submit" className="w-full" disabled={isFeedbackLoading}>
                                      {isFeedbackLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                      {isFeedbackLoading ? 'Submitting...' : 'Submit Feedback'}
                                  </Button>
                              </form>
                          </CardContent>
                      </Card>
                  </div>
              </motion.section>

          </main>

          {/* Footer */}
          <footer className="border-t bg-muted/50">
              <div className="container py-8">
                  <div className="flex flex-col-reverse items-center justify-between gap-8 md:flex-row">
                      <div className="text-center text-sm text-muted-foreground md:text-left">
                          <p>&copy; {new Date().getFullYear()} Career Compass. All Rights Reserved.</p>
                          <p className="mt-1">Built with Next.js, Firebase, and Google AI.</p>
                      </div>
                      <div className="flex items-center gap-4">
                          <Button variant="ghost" size="icon" asChild>
                              <Link href="#" aria-label="Twitter">
                                  <Twitter className="h-5 w-5" />
                              </Link>
                          </Button>
                           <Button variant="ghost" size="icon" asChild>
                              <Link href="#" aria-label="GitHub">
                                  <Github className="h-5 w-5" />
                              </Link>
                          </Button>
                           <Button variant="ghost" size="icon" asChild>
                              <Link href="#" aria-label="LinkedIn">
                                  <Linkedin className="h-5 w-5" />
                              </Link>
                          </Button>
                      </div>
                  </div>
                   <div className="mt-8 flex items-center justify-center gap-6 border-t pt-8 text-sm">
                      <Link href="#" className="text-muted-foreground hover:text-foreground">
                          Terms of Service
                      </Link>
                      <Link href="#" className="text-muted-foreground hover:text-foreground">
                          Privacy Policy
                      </Link>
                  </div>
              </div>
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
