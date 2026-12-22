import type { Locator } from '@playwright/test';

// These samples have solid backgrounds. Resolve transparent ancestors so the
// assertion measures the rendered text pairing, rather than CSS token values.
export async function textContrast(locator: Locator, pseudo?: '::placeholder') {
  const sample = await locator.evaluate((element, pseudo) => {
    const rgba = (value: string) => {
      const channels = value.match(/[\d.]+/g)!.map(Number);
      return [...channels.slice(0, 3), channels[3] ?? 1];
    };
    const over = (front: number[], back: number[]) =>
      front.slice(0, 3).map((channel, index) => channel * front[3] + back[index] * (1 - front[3]));
    const backgrounds: number[][] = [];
    for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
      backgrounds.push(rgba(getComputedStyle(ancestor).backgroundColor));
    }
    const background = backgrounds.reverse().reduce((back, front) => over(front, back), [255, 255, 255]);
    const style = getComputedStyle(element, pseudo);
    return {
      foreground: over(rgba(style.color), background),
      background,
      fontSize: Number.parseFloat(style.fontSize),
      fontWeight: Number.parseInt(style.fontWeight, 10),
    };
  }, pseudo);
  const luminance = (rgb: number[]) => {
    const linear = rgb.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(sample.foreground), luminance(sample.background)].sort((a, b) => b - a);
  return { ...sample, ratio: (values[0] + 0.05) / (values[1] + 0.05) };
}
