import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface CustomSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  showValue?: boolean;
  valueLabel?: string;
}

export function CustomSlider({ 
  label, 
  value, 
  min, 
  max, 
  onChange, 
  showValue = true,
  valueLabel = ''
}: CustomSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-slate-300">
          {label}
        </Label>
        {showValue && (
          <Badge variant="outline" className="bg-violet-500/10 border-violet-500/30 text-violet-300">
            {value}{valueLabel}
          </Badge>
        )}
      </div>
      <div className="relative">
        <div className="w-full h-2 bg-slate-800 rounded-full">
          <div 
            className="h-2 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="absolute inset-0 w-full h-2 opacity-0 cursor-pointer"
        />
        <div 
          className="absolute top-1/2 w-5 h-5 bg-white rounded-full shadow-lg border-2 border-violet-500 transform -translate-y-1/2 transition-all duration-200 hover:scale-110 cursor-pointer"
          style={{ left: `calc(${percentage}% - 10px)` }}
        />
      </div>
    </div>
  );
}