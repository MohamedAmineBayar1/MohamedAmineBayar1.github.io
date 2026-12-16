export type Variant = 'bw' | 'color';

export default function BookApp({ variant }: { variant: Variant }) {
  return <main data-variant={variant} />;
}
