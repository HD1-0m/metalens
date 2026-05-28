export interface MetadataItem {
  label: string;
  value: string | number;
  category: string;
}

export interface ExifData {
  items: MetadataItem[];
  make?: string;
  model?: string;
  dateTime?: string;
  iso?: string;
  exposureTime?: string;
  fNumber?: string;
}
