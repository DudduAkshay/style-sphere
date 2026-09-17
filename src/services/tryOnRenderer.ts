import type { NailArtDesign, NailColor, SkinToneId } from '../types'

export interface TryOnInput {
  skinTone: SkinToneId
  color: NailColor
  design: NailArtDesign
}

export interface TryOnResult {
  renderer: 'mock-layered'
  skinTone: SkinToneId
  colorHex: string
  designPattern: NailArtDesign['pattern']
  note: string
}

export interface TryOnRenderer {
  render(input: TryOnInput): Promise<TryOnResult>
}

export const MockTryOnRenderer: TryOnRenderer = {
  async render(input) {
    return {
      renderer: 'mock-layered',
      skinTone: input.skinTone,
      colorHex: input.color.hex,
      designPattern: input.design.pattern,
      note: 'Preview uses prepared hand imagery. Computer vision, AR, and generative try-on can replace this renderer later.',
    }
  },
}
