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
  /** Shared date (dd/mm/yyyy) + 24-hour time (hh:mm) input; the value is `YYYY-MM-DDTHH:mm`, or '' while incomplete. */
  | 'datetime'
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
  /** Regular expression the whole value must match. */
  pattern?: string;
  /** On-screen keyboard hint for text inputs. */
  inputMode?: 'text' | 'numeric';
  disabled?: boolean;
  /** Take half the form's width, so two consecutive half fields sit side by side. */
  half?: boolean;
}
