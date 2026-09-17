import { AI_FASHION_ASSISTANT_ID } from '../constants'

const replies: { keys: string[]; text: string }[] = [
  {
    keys: ['saree', 'sari', 'drape', 'pallu'],
    text: 'For a saree, start with the silhouette of the blouse. A sweetheart or square neck photographs softer than a high collar. Keep the pallu lightly starched so the drape holds, and pair with one hero jewel — either a choker or a longer haar, not both.',
  },
  {
    keys: ['color', 'colour', 'palette', 'shade', 'undertone'],
    text: 'Let complexion lead the palette. Warm undertones glow in ivory, marigold, and dusty rose; cooler undertones prefer champagne, dusty lilac, and jewel blues. Repeat one accent colour in jewellery or nails so the look feels composed rather than busy.',
  },
  {
    keys: ['accessor', 'jewel', 'earring', 'necklace', 'bag'],
    text: 'Choose one statement accessory and keep the rest quiet. If the neckline is ornate, skip a heavy necklace and lean on earrings plus a sleek clutch. Metallic finishes should echo the embroidery — antique gold with zardozi, rose gold with blush sequins.',
  },
  {
    keys: ['hair', 'hairstyle', 'bun', 'braid'],
    text: 'Hair should frame the neckline. Open waves suit high collars; a low bun or soft braid keeps a plunging or off-shoulder neckline elegant. Add a small floral or pearl pin rather than a large maang tikka if the jewellery is already strong.',
  },
  {
    keys: ['nail', 'manicure'],
    text: 'Keep nails short-to-medium so they photograph cleanly with jewellery. Soft nude, blush, or a muted rose works with most Indian festive palettes. Save chrome or neon for editorial looks, not wedding functions.',
  },
  {
    keys: ['wedding', 'bridal', 'reception', 'sangeet', 'mehendi', 'engagement'],
    text: 'Build the event from movement: mehendi can be lighter and colourful, sangeet needs stretch and sparkle, the ceremony benefits from modest coverage, and reception can be the most sculpted silhouette. Repeat one family colour across functions so photographs feel like a collection.',
  },
  {
    keys: ['wardrobe', 'capsule', 'work', 'office'],
    text: 'A working capsule is five silhouettes you actually repeat: tailored trousers, a midi dress, a structured kurta, a soft blouse, and one evening piece. Stick to a 4-colour story so mixing is automatic. Fit at the shoulder and hem matters more than new trends.',
  },
  {
    keys: ['trend', '2026', 'fashion week'],
    text: 'The wearable trends right now are quietly luxurious: fluid drapes, tissue textures, sculptural sleeves, and jewellery that looks inherited rather than costume. Skip anything that only works on a runway walk — your closet should survive real lighting and real hours.',
  },
  {
    keys: ['custom', 'design', 'outfit idea', 'look'],
    text: 'A custom outfit starts with how you want to feel in the room — composed, festive, or cinematic — then we lock silhouette, fabric weight, and neckline. Share the venue and time of day and I will sketch two directions: one classic, one slightly unexpected.',
  },
  {
    keys: ['outfit', 'wear', 'dress', 'lehenga', 'suit'],
    text: 'Start with the venue and hour, then choose a silhouette that moves with you. Structured lehengas for seated ceremonies, lighter Anarkalis for long evenings, and a well-cut suit when you want presence without volume. We can refine fabric and colour once the shape is right.',
  },
]

const fallback =
  'Tell me the event, time of day, and how covered you want to feel. I will suggest a silhouette, colour story, accessories, hair, and nails as one complete look — professionally, and clearly as an AI fashion assistant for this demo.'

export const FashionAssistantService = {
  reply(userText: string): string {
    const hay = userText.toLowerCase()
    const match = replies.find((item) => item.keys.some((key) => hay.includes(key)))
    return match?.text ?? fallback
  },

  demoDesignerLine(topic?: string): string {
    return this.reply(topic || 'custom outfit idea for a reception')
  },

  assistantId() {
    return AI_FASHION_ASSISTANT_ID
  },
}
