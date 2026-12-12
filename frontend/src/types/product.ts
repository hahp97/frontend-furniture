export type ProductFrame = {
  index: number;
  angle: number;
  url: string;
  width: number;
  height: number;
};

export type ProductFrames = {
  product_id: string;
  frames: ProductFrame[];
};
