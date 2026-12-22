import { Link } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';

const Logo = () => (
  <img src={`${import.meta.env.BASE_URL}muster-icon.svg`} alt="" className="size-full" />
);

export const Brand = () => {
  const { t } = useTranslation('common');
  return (
    <Link
      to="/"
      aria-label={`Muster — ${t('navigation.home')}`}
      className="flex items-center gap-2 min-w-0 focus-ring-primary rounded-sm"
    >
      <span className="size-9 shrink-0">
        <Logo />
      </span>
      <span className="font-heading text-xl font-bold tracking-widest text-foreground">MUSTER</span>
    </Link>
  );
};

export default Logo;
