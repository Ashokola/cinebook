import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface Props {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}

export function GenreFilter({ options, selected, onToggle }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt, i) => {
        const active = selected.includes(opt);
        return (
          <motion.button
            key={opt}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            onClick={() => onToggle(opt)}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-medium border transition-all',
              active
                ? 'bg-accent text-white border-accent'
                : 'bg-card-app text-muted-app border-line hover:border-accent hover:text-accent',
            )}
          >
            {opt}
          </motion.button>
        );
      })}
    </div>
  );
}
