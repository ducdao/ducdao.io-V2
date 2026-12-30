import { Buttons } from './buttons';

export interface Cards {
  content: string;
  imgAlt: string;
  imgSrc: string;
  fallbackImgSrc?: string;
  order?: number;
  subtitle: string;
  title: string;
  tooltip?: string;
  buttons?: Buttons[];
}
