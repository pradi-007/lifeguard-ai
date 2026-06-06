import { useState, useRef, useEffect } from "react";
import { useAnalyzeEmergency } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Activity, Mic, MicOff, Send, AlertTriangle, ListChecks, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function Analyze() {
  const [description, setDescription] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const analyzeMut = useAnalyzeEmergency();
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setLat(pos.coords.latitude); setLng(pos.coords.longitude); },
        () => {}
      );
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setDescription((prev) => prev ? prev + " " + finalTranscript : finalTranscript);
        }
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListen = () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition not supported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleAnalyze = () => {
    if (!description.trim()) {
      toast.error("Please provide a description first.");
      return;
    }
    analyzeMut.mutate({
      data: { description, latitude: lat, longitude: lng }
    });
  };

  const result = analyzeMut.data;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 border-b border-border/50 pb-6">
        <div className="p-3 bg-secondary/10 text-secondary rounded-xl border border-secondary/20 shadow-inner">
          <Activity size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">AI Emergency Analyzer</h1>
          <p className="text-muted-foreground text-lg">Get immediate procedural advice for any situation.</p>
        </div>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50 shadow-lg">
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="relative">
            <Textarea
              placeholder="Describe the situation clearly... e.g., 'Someone is having a severe allergic reaction and struggling to breathe.'"
              className="min-h-[160px] text-lg p-5 bg-background border-border/50 resize-none pr-16 focus-visible:ring-secondary"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={analyzeMut.isPending}
            />
            <Button
              size="icon"
              variant="outline"
              className={`absolute bottom-4 right-4 h-12 w-12 rounded-full border-border/50 shadow-sm transition-all
                ${isListening ? 'bg-destructive/20 text-destructive border-destructive/30 animate-pulse' : 'bg-background hover:bg-secondary/10 hover:text-secondary'}`}
              onClick={toggleListen}
              disabled={analyzeMut.isPending}
            >
              {isListening ? <MicOff size={24} /> : <Mic size={24} />}
            </Button>
          </div>

          <div className="flex justify-end">
            <Button
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold h-14 px-10 text-lg shadow-[0_0_15px_rgba(59,130,246,0.3)]"
              onClick={handleAnalyze}
              disabled={analyzeMut.isPending || !description.trim()}
            >
              {analyzeMut.isPending ? "Analyzing Data..." : "Analyze Situation"}
              {!analyzeMut.isPending && <Send className="ml-3" size={20} />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {analyzeMut.isPending && (
        <div className="space-y-6 pt-6">
          <Skeleton className="h-20 w-full rounded-2xl bg-card/50" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-64 w-full rounded-2xl bg-card/50" />
            <Skeleton className="h-64 w-full rounded-2xl bg-card/50" />
          </div>
        </div>
      )}

      {result && !analyzeMut.isPending && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pt-4">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center bg-card/80 p-6 md:p-8 rounded-2xl border border-border shadow-lg">
            <div className="flex-1 space-y-2">
              <h3 className="text-2xl font-black tracking-tight">Analysis Complete</h3>
              <p className="text-muted-foreground text-lg leading-relaxed">{result.summary}</p>
            </div>
            <div className="flex flex-col items-start md:items-end gap-3 shrink-0 bg-background/50 p-4 rounded-xl border border-border/50">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Classification</span>
              <StatusBadge type={result.emergencyType} isType />
              <span className={`px-4 py-1.5 rounded-full text-sm font-black uppercase tracking-widest mt-1 shadow-sm
                ${result.severity === 'critical' ? 'bg-destructive text-destructive-foreground shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 
                  result.severity === 'high' ? 'bg-orange-500 text-white' : 
                  'bg-yellow-500 text-white'}`}>
                {result.severity} SEVERITY
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-destructive/30 bg-destructive/5 overflow-hidden">
              <CardHeader className="pb-4 border-b border-destructive/10 bg-destructive/10">
                <CardTitle className="flex items-center gap-3 text-destructive text-xl">
                  <AlertTriangle size={24} /> Immediate Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <ul className="space-y-4">
                  {result.immediateActions.map((action, i) => (
                    <li key={i} className="flex gap-4 items-start">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-destructive/20 text-destructive font-mono font-bold text-sm shrink-0">{i+1}</span>
                      <span className="text-foreground/90 leading-relaxed font-medium">{action}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-secondary/30 bg-secondary/5 overflow-hidden">
              <CardHeader className="pb-4 border-b border-secondary/10 bg-secondary/10">
                <CardTitle className="flex items-center gap-3 text-secondary text-xl">
                  <ListChecks size={24} /> Safety Instructions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <ul className="space-y-4">
                  {result.safetyInstructions.map((instruction, i) => (
                    <li key={i} className="flex gap-4 items-start">
                      <span className="w-2 h-2 rounded-full bg-secondary mt-2 shrink-0 shadow-[0_0_5px_rgba(59,130,246,0.5)]" />
                      <span className="text-foreground/90 leading-relaxed">{instruction}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {result.recommendedServices && result.recommendedServices.length > 0 && (
            <Card className="border-border bg-card/40">
              <CardHeader className="pb-4 border-b border-border/50">
                <CardTitle className="flex items-center gap-3 text-primary text-xl">
                  <Building size={24} /> Recommended Services
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-3">
                  {result.recommendedServices.map((srv, i) => (
                    <div key={i} className="px-4 py-2 rounded-xl bg-background border border-border font-medium shadow-sm flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {srv}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
}
