export interface NavItem {
  id: string;
  label: string;
  /** Renders a router link when set; otherwise the item emits `itemSelected`. */
  route?: string;
  disabled?: boolean;
}
