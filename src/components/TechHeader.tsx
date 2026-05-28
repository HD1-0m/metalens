import { Cpu, Info } from 'lucide-react';

export default function TechHeader() {
  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 border-b border-ink/10 pb-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-accent">
          <Cpu size={20} />
          <span className="text-xs font-bold font-mono uppercase tracking-[0.3em]">System Analyser</span>
        </div>
        <h1 className="text-6xl font-medium tracking-tighter leading-none">
          MetaLens
        </h1>
        <p className="text-ink/60 max-w-md text-sm leading-relaxed">
          Technical extraction of exchangeable image file format (EXIF) data. 
          Precision metadata visualization for imaging professionals.
        </p>
      </div>
      
      <div className="flex items-center gap-6 text-[10px] font-mono uppercase tracking-widest text-ink/40">
        <div className="flex flex-col items-end">
          <span>Status</span>
          <span className="text-ink font-bold">Terminal Operational</span>
        </div>
        <div className="flex flex-col items-end">
          <span>Module</span>
          <span className="text-ink font-bold">Exif-0x3a</span>
        </div>
        <div className="flex flex-col items-end">
          <span>Version</span>
          <span className="text-ink font-bold">2.4.0-PRC</span>
        </div>
      </div>
    </header>
  );
}
