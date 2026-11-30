export type PrintAlign = 'left' | 'center' | 'right';

type LineStyle = {
  align?: PrintAlign;
  bold?: boolean;
  /** Font size in printer points; 24 is the Sunmi default. */
  size?: number;
};

export type PrintLine =
  | ({ type: 'text'; text: string } & LineStyle)
  | ({ type: 'row'; left: string; right: string } & LineStyle)
  | { type: 'feed'; lines?: number };
