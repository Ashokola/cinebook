import type { SeatCategory } from '@/types';
import { formatCurrency } from '@/utils/formatters';

interface Props {
  category: SeatCategory;
  count: number;
  pricePerSeat: number;
  total: number;
}

export function SeatCategoryRow({ category, count, pricePerSeat, total }: Props) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div>
        <div className="font-medium capitalize">{category.toLowerCase()}</div>
        <div className="text-xs text-muted-app">
          {count} × {formatCurrency(pricePerSeat)}
        </div>
      </div>
      <div className="font-semibold">{formatCurrency(total)}</div>
    </div>
  );
}
