import BlockIcon from '@mui/icons-material/BlockOutlined';
import UtilitiesIcon from '@mui/icons-material/BoltOutlined';
import BusinessIcon from '@mui/icons-material/BusinessCenterOutlined';
import TransportationIcon from '@mui/icons-material/DirectionsCarOutlined';
import TravelIcon from '@mui/icons-material/FlightOutlined';
import BeverageIcon from '@mui/icons-material/LocalCafeOutlined';
import HealthcareIcon from '@mui/icons-material/MedicalServicesOutlined';
import OtherIcon from '@mui/icons-material/MoreHorizOutlined';
import SalaryIcon from '@mui/icons-material/PaymentsOutlined';
import DiningIcon from '@mui/icons-material/RestaurantOutlined';
import EducationIcon from '@mui/icons-material/SchoolOutlined';
import ShoppingIcon from '@mui/icons-material/ShoppingBagOutlined';
import GroceryIcon from '@mui/icons-material/ShoppingBasketOutlined';
import EntertainmentIcon from '@mui/icons-material/SportsEsportsOutlined';
import InvestmentIcon from '@mui/icons-material/TrendingUpOutlined';
import SupportIcon from '@mui/icons-material/VolunteerActivismOutlined';
import { SvgIconProps } from '@mui/material';
import { ComponentType } from 'react';

import { useCategoryColor } from '@/hooks/useCategoryColor';
import { ExpenseCategory } from '@/types/common';

const CATEGORY_ICONS: Record<ExpenseCategory, ComponentType<SvgIconProps>> = {
  NONE: BlockIcon,
  FOOD: DiningIcon,
  GROCERY: GroceryIcon,
  BEVERAGE: BeverageIcon,
  TRANSPORTATION: TransportationIcon,
  ENTERTAINMENT: EntertainmentIcon,
  UTILITIES: UtilitiesIcon,
  HEALTHCARE: HealthcareIcon,
  EDUCATION: EducationIcon,
  SHOPPING: ShoppingIcon,
  TRAVEL: TravelIcon,
  SALARY: SalaryIcon,
  BUSINESS: BusinessIcon,
  INVESTMENT: InvestmentIcon,
  SUPPORT: SupportIcon,
  OTHER: OtherIcon,
};

interface CategoryIconProps {
  category: string;
}

/** Category glyph tinted with its chart color. Decorative: pair it with the name. */
export const CategoryIcon = ({ category }: CategoryIconProps) => {
  const Icon = CATEGORY_ICONS[category as ExpenseCategory] ?? OtherIcon;
  // NONE and OTHER have chart colors too pale to read as a glyph.
  const isNeutral = category === 'NONE' || category === 'OTHER';
  const categoryColor = useCategoryColor();
  const color = isNeutral ? undefined : categoryColor(category);

  return (
    <Icon
      aria-hidden
      sx={{ fontSize: 18, flexShrink: 0, color: color ?? 'text.secondary' }}
    />
  );
};
