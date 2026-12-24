export type Block =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { code: string; label: string }
  | { table: { head: string[]; rows: string[][] } }

export interface Section {
  id: string
  title: string
  blocks: Block[]
}

export const SECTIONS: Section[] = [
  {
    id: 'getting-started',
    title: 'Getting started',
    blocks: [
      { p: 'Pheri needs three things before it can plan a round: where your shop is, where today’s stops are, and how many riders are going out. Setting it up the first time takes about ten minutes.' },
      {
        ol: [
          'Open the link you were sent on WhatsApp and choose your town.',
          'Drop the pin on your shop. Every round starts and ends there.',
          'Add today’s stops (see Adding stops), or import them from a sheet.',
          'Choose the number of riders and press Plan.',
          'Check the order on the map, then send each rider the list.',
        ],
      },
      { p: 'You do not have to accept the order Pheri gives. Drag any stop to another place in the list and the distance and time are worked out again for your order.' },
    ],
  },
  {
    id: 'adding-stops',
    title: 'Adding stops',
    blocks: [
      { p: 'A stop is one delivery at one address. There are three ways to add stops, and you can mix them in the same round.' },
      {
        ul: [
          'Type it: name, then address or landmark. Pheri suggests matches as you type; pick one or drop a pin yourself.',
          'Pick a regular: customers you have delivered to before are saved. Tick the ones who need a delivery today.',
          'Standing order (Dukaan and Distributor): a regular who is on every round until you pause them, with the days of the week you choose.',
        ],
      },
      {
        table: {
          head: ['Field', 'Needed', 'What it is for'],
          rows: [
            ['Name', 'Yes', 'Who the rider asks for. A person, a shop or a flat number.'],
            ['Address or pin', 'Yes', 'A typed address, a landmark, or a pin dropped on the map.'],
            ['Note', 'No', 'What to drop or collect: “2 L toned”, “1 empty can back”.'],
            ['Phone', 'No', 'Shown on the rider’s list so he can call from the gate.'],
            ['Amount to collect', 'No', 'Printed on the list. Pheri does not collect or record payments.'],
          ],
        },
      },
      { p: 'If an address cannot be found, the stop is kept with a warning and left out of the round until you drop a pin for it. A pin you drop is remembered for that customer.' },
    ],
  },
  {
    id: 'importing-stops',
    title: 'Importing stops from a sheet',
    blocks: [
      { p: 'On Dukaan and Distributor you can bring in a whole day at once from Excel or Google Sheets. Save the sheet as CSV, or simply copy the rows and paste them into the import box.' },
      { p: 'The first row must be the headings. Only name and address are required; the order of the columns does not matter.' },
      {
        label: 'A CSV file Pheri can import',
        code: 'name,address,note,phone,collect\nAnand Sweets,"Shop 4, Station Road",40 L full cream,,\nVerma ji,"H. No. 114, School Road",3 L and 1 curd,98XXXXXX10,180\nHostel mess,"Block C, Bagh Road",25 L toned,,',
      },
      {
        ul: [
          'Rows with no address are skipped and listed at the end, so you can fix them one by one.',
          'A customer whose name and address match a saved regular is not created twice.',
          'An import cannot take a round past the stop limit of your plan; the extra rows wait in a list called Not planned.',
          'Hindi and English both work for names and notes. Addresses are matched best when the road or colony name is written out.',
        ],
      },
    ],
  },
  {
    id: 'riders',
    title: 'Splitting a round between riders',
    blocks: [
      { p: 'With more than one rider, Pheri first divides the stops by direction from your shop, like slices of a cake, so that each rider keeps to his own side of town. It then orders each slice on its own.' },
      {
        ul: [
          'Shares are kept nearly equal by number of stops. To give one rider fewer, lock stops to the other rider.',
          'Lock a stop to a rider when a customer must be served by a particular person. A locked stop is never moved to someone else.',
          'A rider with a tempo and a rider on a scooter are treated the same in the free and Dukaan plans. Distributor lets you set a load for each.',
        ],
      },
      { p: 'The time shown for a split round is the time until the last rider is back, not the riders’ times added together.' },
    ],
  },
  {
    id: 'how-the-order-is-worked-out',
    title: 'How the order is worked out',
    blocks: [
      { p: 'There is no secret here, and it runs in under a second.' },
      {
        ol: [
          'Nearest neighbour: start at the shop and always go to the closest stop not yet visited. This gives a reasonable round with a few silly crossings in it.',
          '2-opt: take any two legs of the round, and see whether reversing the stretch between them makes the round shorter. If it does, keep the change. Repeat until no reversal helps.',
        ],
      },
      { p: 'Distance is measured along roads. Time assumes 18 km/h in town and 4 minutes at each stop; fuel assumes ₹2.10 a km for a scooter. Change all three under Settings to match your riders and vehicles.' },
      { p: 'Pheri does not know about traffic, one-way timings or a closed road. Pin a stop to a position (first, last, or before another stop) to work around what you know and it does not. The planner on the home page uses exactly this method on an invented street grid.' },
    ],
  },
  {
    id: 'sharing-a-round',
    title: 'Sharing a round on WhatsApp',
    blocks: [
      { p: 'Press Send next to a rider and WhatsApp opens with his list already typed. You choose the chat and press send yourself; Pheri never sends a message from its own number.' },
      {
        label: 'What the rider receives',
        code: '*Pheri · today’s round · Rider 1 of 2*\n5 stops · 6.4 km · about 41 min\n\n1. Verma ji, Mandi Road × School Road — 3 L, 1 curd\n2. Mehra Tea Stall, Naya Bazaar × Peepal Gali — 10 L\n…\n\nThen back to the shop.',
      },
      {
        ul: [
          'The rider needs WhatsApp and nothing else. There is no rider app and no login.',
          'Each address in the real list is a link that opens in the rider’s own maps app.',
          'If the round changes after you have sent it, press Send again. The new message says which stops were added or removed.',
          'No WhatsApp? Print the list on one page, or copy it as plain text.',
        ],
      },
    ],
  },
  {
    id: 'changes-during-the-day',
    title: 'Changes during the day',
    blocks: [
      { p: 'Orders do not stop at 7:30. On Dukaan and Distributor you can change a round that is already out.' },
      {
        ul: [
          'Add a stop: it is given to the rider whose remaining round it lengthens least.',
          'Mark stops done as the rider reports them. Only the stops still to be done are re-ordered.',
          'Urgent (Distributor): the stop moves to the front of the nearest rider’s remaining list.',
          'Cancelled: remove the stop; the rider’s next message shows it struck out.',
        ],
      },
      { p: 'Pheri does not follow the rider’s phone, so it knows a stop is done only when you mark it.' },
    ],
  },
  {
    id: 'limits',
    title: 'Limits',
    blocks: [
      {
        table: {
          head: ['', 'Akela', 'Dukaan', 'Distributor'],
          rows: [
            ['Riders', '1', '5', 'No limit'],
            ['Stops in one round', '25', '80', '200'],
            ['Rounds a day', '1', '1', '4'],
            ['Saved regulars', '50', '500', '5,000'],
            ['Past rounds kept', '7 days', '3 months', '12 months'],
          ],
        },
      },
      {
        ul: [
          'All stops in a round must be within 40 km of the shop. Pheri is for one town, not for routes between cities.',
          'A CSV import can hold at most 500 rows and 1 MB.',
          'A note can be up to 120 characters, so it fits on one line of the rider’s list.',
          'The planner on the home page of this website is a small version: 14 stops, 3 riders and one invented neighbourhood.',
        ],
      },
    ],
  },
  {
    id: 'keyboard-and-touch',
    title: 'Keyboard and touch',
    blocks: [
      { p: 'Everything on the map can be done without a mouse.' },
      {
        table: {
          head: ['To do this', 'Touch', 'Keyboard'],
          rows: [
            ['Add a stop', 'Tap a crossing', 'Press the Add a stop button'],
            ['Select a stop', 'Tap it', 'Tab to it'],
            ['Move a stop', 'Drag it', 'Arrow keys'],
            ['Remove a stop', 'Select it, then Remove', 'Delete or Backspace'],
            ['Search these docs', 'Tap the search box', 'Press /'],
          ],
        },
      },
    ],
  },
  {
    id: 'your-data',
    title: 'Your data',
    blocks: [
      { p: 'Your customer list is yours. Pheri keeps names, addresses, notes and phone numbers only to plan your rounds, and shows them to nobody else.' },
      {
        ul: [
          'Export everything as a sheet at any time, on every plan.',
          'Delete a customer and their past stops go with them.',
          'Close the account and all of it is erased within 30 days.',
          'Riders’ phone numbers are never stored: you pick the WhatsApp chat yourself each time.',
        ],
      },
      { p: 'This website is a concept and Pheri is a fictional company. Nothing you do on this site is stored on a server; the planner and this search run entirely in your browser.' },
    ],
  },
]

export function sectionText(s: Section): string {
  const parts: string[] = [s.title]
  for (const b of s.blocks) {
    if ('p' in b) parts.push(b.p)
    else if ('ul' in b) parts.push(...b.ul)
    else if ('ol' in b) parts.push(...b.ol)
    else if ('code' in b) parts.push(b.label, b.code)
    else parts.push(...b.table.head, ...b.table.rows.flat())
  }
  return parts.join(' \n ').toLowerCase()
}
