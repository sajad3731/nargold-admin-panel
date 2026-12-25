export interface TopBoxProps {
  mode?: 'CREATE' | 'EDIT' | null;
  rightSection?: any;
  onCancel?: () => void;
  onEdit?: () => void;
  inProgress?: boolean;
}
