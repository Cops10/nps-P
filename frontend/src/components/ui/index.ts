/**
 * Index optimisé pour les composants UI
 * Exporte les versions Server Components par défaut
 */

// Server Components (par défaut)
export { Card, CardTitle } from './Card.server';
export { Spinner } from './Spinner';
export { Input } from './Input';

// Client Components (uniquement si nécessaire)
export { Button } from './Button';
export { FormField } from '../forms/FormField';
export { FormTextArea } from '../forms/FormTextArea';

// Client Components avec animations
export { AnimatedCard } from './Card';

// Composants d'accessibilité (nécessitent d'être des Client Components)
export { 
  SkipLink, 
  LiveRegion, 
  FocusTrap, 
  useScreenReader,
  useFocusManagement,
  useAccessibilityPreferences 
} from './AccessibleComponents';

// Composants avancés
export { 
  OptimizedImage, 
  AvatarImage, 
  CourseImage 
} from './OptimizedImage';

// Error handling
export { 
  ErrorBoundary
} from './ErrorBoundary';

export { 
  EnhancedErrorBoundary 
} from './EnhancedErrorBoundary';

// Loading states
export { 
  LoadingSpinner 
} from './LoadingSpinner';

// Toast system
export { 
  AdvancedToaster 
} from './AdvancedToast';
