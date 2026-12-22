import type { CSSProperties, DetailedHTMLProps, HTMLAttributes, ReactNode } from "react";

interface HTMLModelAttributes extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
  src?: string;
  alt?: string;
  stagemode?: string;
  environmentmap?: string;
  autoplay?: boolean;
  loop?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      model: HTMLModelAttributes;
    }
  }
}

export {};
