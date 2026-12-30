import { championImageUrl } from '../data/ddragon.ts'
import type { Champion } from '../types.ts'

export function ChampionIcon({ champion, version, size = 48 }: { champion: Champion; version: string; size?: number }) {
  return (
    <img
      className="champ-icon"
      src={championImageUrl(version, champion.image)}
      alt={champion.name}
      width={size}
      height={size}
      loading="lazy"
    />
  )
}