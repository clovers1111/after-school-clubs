export interface RequestFieldOption {
  label: string;
  value: string;
}

export type RequestFieldType =
  | 'text'
  | 'email'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'textarea'
  | 'select';

export interface RequestField {
  /** Key of this field's value in the emitted record. */
  key: string;
  label: string;
  type?: RequestFieldType;
  placeholder?: string;
  options?: readonly RequestFieldOption[];
  rows?: number;
  /** Starting value, also restored on reset. */
  initialValue?: string;
  required?: boolean;
  maxLength?: number;
}
