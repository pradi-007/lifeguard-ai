import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, Activity, Lock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--primary)/15%,transparent_50%)] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,var(--secondary)/15%,transparent_50%)] pointer-events-none"></div>
      
      <header className="px-6 py-6 flex items-center justify-between z-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <Shield className="text-primary" size={32} />
          <span className="text-2xl font-black tracking-tighter">LifeGuard AI</span>
        </div>
        <div className="flex gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" className="font-semibold hidden sm:inline-flex">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button className="font-semibold bg-primary hover:bg-primary/90 text-primary-foreground">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 z-10 mt-12 md:mt-0">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            <Zap size={16} /> AI-Powered Emergency Response
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-500">
            Your Trusted Guardian <br className="hidden md:block"/> In Your Pocket
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Instant AI analysis, real-time location sharing, and immediate connection to nearby services during critical moments.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/sign-up">
              <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                Setup Your Profile
              </Button>
            </Link>
            <Link href="/sign-in" className="sm:hidden">
              <Button size="lg" variant="outline" className="w-full text-lg h-14 px-8 font-bold">
                Sign In
              </Button>
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-5xl mx-auto w-full pb-20">
          <div className="p-6 rounded-2xl bg-card/40 border border-border backdrop-blur flex flex-col items-center text-center gap-4">
            <div className="p-4 bg-primary/10 rounded-full text-primary">
              <Shield size={32} />
            </div>
            <h3 className="text-xl font-bold">One-Tap SOS</h3>
            <p className="text-muted-foreground leading-relaxed">Instantly transmit your GPS coordinates and emergency details to your contacts and local services.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card/40 border border-border backdrop-blur flex flex-col items-center text-center gap-4">
            <div className="p-4 bg-secondary/10 rounded-full text-secondary">
              <Activity size={32} />
            </div>
            <h3 className="text-xl font-bold">AI Analyzer</h3>
            <p className="text-muted-foreground leading-relaxed">Describe your situation to receive immediate, tailored survival and medical instructions.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card/40 border border-border backdrop-blur flex flex-col items-center text-center gap-4">
            <div className="p-4 bg-accent/10 rounded-full text-accent">
              <Lock size={32} />
            </div>
            <h3 className="text-xl font-bold">Secure Medical ID</h3>
            <p className="text-muted-foreground leading-relaxed">Store your blood type, conditions, and allergies securely to assist first responders.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
