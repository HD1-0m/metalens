import { motion } from 'motion/react';
import { MetadataItem } from '../types';

interface MetadataGridProps {
  items: MetadataItem[];
}

export default function MetadataGrid({ items }: MetadataGridProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 border border-ink/10 rounded-xl bg-white/50">
        <p className="text-ink/40 font-mono text-sm uppercase tracking-widest">No metadata found</p>
      </div>
    );
  }

  // Group items by category
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MetadataItem[]>);

  return (
    <div className="space-y-12">
      {Object.entries(grouped).map(([category, categoryItems], idx) => (
        <motion.section
          key={category}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-ink/40">
              {category}
            </h3>
            <div className="h-px flex-1 bg-ink/10" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-ink/5 border border-ink/5 rounded-lg overflow-hidden">
            {categoryItems.map((item, itemIdx) => (
              <div 
                key={`${category}-${item.label}`}
                className="data-row flex justify-between items-center p-4 bg-white/80 transition-colors"
                id={`metadata-row-${idx}-${itemIdx}`}
              >
                <span className="text-xs font-mono text-ink/50 uppercase tracking-wider">{item.label}</span>
                <span className="text-sm font-medium font-mono text-right break-all ml-4">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.section>
      ))}
    </div>
  );
}
