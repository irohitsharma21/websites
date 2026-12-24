// What each photograph shows. The hotel is fictional, so every picture is illustrative: free-licence photographs by
// other people (credits in ASSETS.md), graded to the hour each room is shown at by tools/grade-photos.mjs.
import type { ImgEntry } from '@rohit/kit/picture'
import manifest from './images.json'
import type { RoomId } from './stay'

export const img = manifest as Record<string, ImgEntry>

export const PHOTO_NOTE = 'Aath Pehar is fictional. The photographs are illustrative: free-licence pictures of the kind of room, meal and hill described here, not of a real hotel.'

export interface Shot {
  key: string
  alt: string
  caption?: string
}
export interface RoomLook {
  /** Field colour of the room's hour. */
  ground: string
  /** The room at its hour; `<key>-before` is the same frame in the light just before. */
  main: Shot
  /** object-position of the main picture when it is cropped tall (phones) and wide. */
  tall: string
  wide: string
  side: Shot
  more?: Shot
}

export const looks: Record<RoomId, RoomLook> = {
  oak: {
    ground: '#33365f',
    main: { key: 'room/oak', alt: 'A low wooden bed with linen covers between two lit lamps, a shuttered window beside it' },
    tall: '8% 50%', wide: '0% 60%',
    side: { key: 'side/oak', alt: 'An old wooden door standing open on evening sun and grass', caption: 'The door opens onto the grass' },
  },
  deodar: {
    ground: '#1e4e76',
    main: { key: 'room/deodar', alt: 'A timber-walled room in morning light, a bed with checked blankets under a curtained window' },
    tall: '66% 50%', wide: '50% 56%',
    side: { key: 'side/deodar', alt: 'A covered wooden balcony with two stools at the rail, looking over a wide green valley', caption: 'Two seats at the balcony rail' },
  },
  himdarshan: {
    ground: '#74394c',
    main: { key: 'room/himdarshan', alt: 'A wooden room with a wall of glass, a telescope and kilims on the floor, blue ridges and a pink sky outside' },
    tall: '15% 50%', wide: '40% 62%',
    side: { key: 'side/himdarshan', alt: 'A free-standing bathtub in a corner of timber and glass, with forest outside', caption: 'The bathtub by the window' },
    more: { key: 'side/bukhari', alt: 'Flames behind the open door of a black iron stove', caption: 'The wood-burning bukhari' },
  },
  bagicha: {
    ground: '#111b36',
    main: { key: 'room/bagicha', alt: 'A timber sitting room at night with deep sofas around a white fireplace and lamplight along the walls' },
    tall: '42% 50%', wide: '50% 60%',
    side: { key: 'side/bagicha', alt: 'A stone courtyard at night with a fire burning at the far end and cushioned seats beside it', caption: 'Your own fire, outside' },
  },
}
