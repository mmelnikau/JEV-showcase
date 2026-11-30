import type { Profile } from "./jev";

/** Demo shoppers for the /ai page. Each profile is sent to Jev as-is. */
export const PERSONAS = {
  tom: {
    label: "Man, 35",
    profile: {
      name: "Tom",
      age: 35,
      gender: "man",
      bio: "Software engineer who grew up on 90s grunge and alt-rock. Lately he's been getting into jazz on quiet evenings.",
      likes: ["Rock", "Indie", "Jazz"],
    },
  },
  emma: {
    label: "Woman, 20",
    profile: {
      name: "Emma",
      age: 20,
      gender: "woman",
      bio: "University student who finds most of her music on TikTok. Big Taylor Swift and K-pop fan, and loves anything she can dance to.",
      likes: ["Pop", "K-pop", "R&B"],
    },
  },
  walter: {
    label: "Man, 68",
    profile: {
      name: "Walter",
      age: 68,
      gender: "man",
      bio: "Retired teacher who still owns the records he bought as a teenager. Lives for 60s and 70s classic rock and the blues.",
      likes: ["Rock", "Blues", "Folk"],
    },
  },
  sofia: {
    label: "Woman, 45",
    profile: {
      name: "Sofia",
      age: 45,
      gender: "woman",
      bio: "Architect who hosts dinner parties most weekends. Wants warm, elegant background music: soul, jazz and French chanson.",
      likes: ["Soul", "Jazz", "Chanson"],
    },
  },
  leo: {
    label: "Teen, 16",
    profile: {
      name: "Leo",
      age: 16,
      gender: "boy",
      bio: "High-school gamer who just got his first turntable. Listens to hip hop, electronic music and heavy metal.",
      likes: ["Hip hop", "Electronic", "Metal"],
    },
  },
} satisfies Record<string, { label: string; profile: Profile }>;

export type PersonaId = keyof typeof PERSONAS;

/** The persona in the URL, or null for none (the plain "date added" order). */
export function parsePersona(value: unknown): PersonaId | null {
  return typeof value === "string" && Object.hasOwn(PERSONAS, value) ? (value as PersonaId) : null;
}
