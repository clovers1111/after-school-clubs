export interface TableColumn<T> {
  /** Property on the row model this column displays. */
  key: keyof T & string;
  header: string;
}
