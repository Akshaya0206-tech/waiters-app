import type { Paise } from '@/types';
import { formatMoney } from '@/utils/money';
import { AppText, type AppTextProps } from './AppText';

interface MoneyTextProps extends Omit<AppTextProps, 'children'> {
  paise: Paise;
}

export function MoneyText({ paise, variant = 'label', ...props }: MoneyTextProps) {
  return (
    <AppText variant={variant} {...props}>
      {formatMoney(paise)}
    </AppText>
  );
}
