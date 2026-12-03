export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type ArmoryCategory = 'weapons' | 'shields' | 'armor' | 'finishes';

export interface RarityMeta {
  label: string;
  icon: string;
  colorClass: string;
  borderClass: string;
}

export const RARITY_META: Record<Rarity, RarityMeta> = {
  common: {
    label: 'Common',
    icon: 'circle',
    colorClass: 'text-rarity-common',
    borderClass: 'border-rarity-common',
  },
  rare: {
    label: 'Rare',
    icon: 'diamond',
    colorClass: 'text-rarity-rare',
    borderClass: 'border-rarity-rare',
  },
  epic: {
    label: 'Epic',
    icon: 'change_history',
    colorClass: 'text-rarity-epic',
    borderClass: 'border-rarity-epic',
  },
  legendary: {
    label: 'Legendary',
    icon: 'crown',
    colorClass: 'text-rarity-legendary',
    borderClass: 'border-rarity-legendary',
  },
};

export interface ArmoryItemStats {
  reach: string;
  windup: string;
  parry: string;
  recovery: string;
}

export interface ArmoryItem {
  id: string;
  category: ArmoryCategory;
  name: string;
  classLabel: string;
  rarity: Rarity;
  owned: boolean;
  equipped: boolean;
  price: number;
  image: string;
  desc: string;
  stats: ArmoryItemStats;
}

export const INITIAL_ARMORY_ITEMS: ArmoryItem[] = [
  {
    id: 'valen-bastard',
    category: 'weapons',
    name: "Valen's Bastard Sword",
    classLabel: 'Two-Handed · Heavy',
    rarity: 'legendary',
    owned: true,
    equipped: true,
    price: 0,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAhjEQ9sv4jwoRWF_-JFMxTM0xMAI6_L-zSVSQGVV5ae4gLVHCeMhBdQP7kpZC_8Pj-RtKJAN8_27kYZK-EYcHbMg9l0fnsloE1R8ZPeEGDzrq3qMjf-SfxBwsAqaBn5Zzd5FGtmk9Yo0TrjmuVI_R0O_4BLSGKfYY9G5e127mgCm5ZRdPL-ma4ZF6ZXu-Nje7pmNBCasYT7AnuZ33oWjz6vSccqnlCfZt5MU6sMWeYHjkwd8444KzOIfzzr5DlnA',
    desc: 'Folded crucible steel balanced for rapid ripostes. Distinct fuller geometry catches arena torchlight during high-stance feints.',
    stats: {
      reach: '1.45 m',
      windup: '380 ms',
      parry: '220 ms',
      recovery: '310 ms',
    },
  },
  {
    id: 'nordic-arming',
    category: 'weapons',
    name: 'Nordic Arming Sword',
    classLabel: 'One-Handed · Fast',
    rarity: 'rare',
    owned: true,
    equipped: false,
    price: 0,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrACV_vPYqj47zsmLBAV_ro-HUk6R96HGDBRMKvGhkOMR1YXGNS6uDrISDO1fV5C5LYPy0AVhAvoK3qUJzQ09iGUzY4xhJVrnRjBHIeOq8lH8_TACdwONUqKUikQtaCtHStsWhT_9ouw_gTb5YH1QB42kywofzrepgTwWn3KTF6y4n8a0oUc8Bh-TJVfM5ivGgpMQDiAoaLiuGWSX3MzOBStKsvgs-Fn3ThgyUOsb3TnbaVIk4htHaG8OZvddSID',
    desc: 'Short-guard duelists blade built for tight lane swaps and punishing counter-slashes.',
    stats: {
      reach: '1.10 m',
      windup: '290 ms',
      parry: '260 ms',
      recovery: '240 ms',
    },
  },
  {
    id: 'ashen-war-axe',
    category: 'weapons',
    name: 'Ashen War Axe',
    classLabel: 'Two-Handed · Cleave',
    rarity: 'epic',
    owned: false,
    equipped: false,
    price: 1200,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBf9Az-rW6XC8LOWunpyxxWqwWREMFp5AbBRDpwNP-vHyhz-jB8rIP5LDsL7y4znT0rO-wg3wg63ehbi9oNBtsWiJFtEcZmNPX6gRtZMMH-KNmp1OIEsWRUN3rwp6oW6EcK8iOGdyCiny_C0wM9296zLMjiWbseBybOkRi908lvdyvvKC2UmcLc5vLAw0Ui7MjoIw1YrAfqhQCQhtZCh5_JP01BMyphj-8zdBI7ouoAyh0e8qNBbdg01A',
    desc: 'Bearded iron head with charred ash haft. Heavy overhead tells demand commitment but shatter guarded stamina.',
    stats: {
      reach: '1.35 m',
      windup: '440 ms',
      parry: '180 ms',
      recovery: '370 ms',
    },
  },
  {
    id: 'iron-oath-blade',
    category: 'weapons',
    name: 'Iron Oath Longsword',
    classLabel: 'Two-Handed · Balanced',
    rarity: 'common',
    owned: true,
    equipped: false,
    price: 0,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAhjEQ9sv4jwoRWF_-JFMxTM0xMAI6_L-zSVSQGVV5ae4gLVHCeMhBdQP7kpZC_8Pj-RtKJAN8_27kYZK-EYcHbMg9l0fnsloE1R8ZPeEGDzrq3qMjf-SfxBwsAqaBn5Zzd5FGtmk9Yo0TrjmuVI_R0O_4BLSGKfYY9G5e127mgCm5ZRdPL-ma4ZF6ZXu-Nje7pmNBCasYT7AnuZ33oWjz6vSccqnlCfZt5MU6sMWeYHjkwd8444KzOIfzzr5DlnA',
    desc: 'Standard-issue dojo training steel with clean edge geometry and predictable wind-up timing.',
    stats: {
      reach: '1.40 m',
      windup: '360 ms',
      parry: '220 ms',
      recovery: '300 ms',
    },
  },
  {
    id: 'oaken-heater',
    category: 'shields',
    name: 'Vanguard Heater Shield',
    classLabel: 'Medium · Steel Rim',
    rarity: 'rare',
    owned: true,
    equipped: true,
    price: 0,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBZDE_rHa1f9b_4Dp_Il819SeU7i-sO9hYaoUYlfDAiMgEna0XI1FrhH5LTba9E2Xj95r8GZCAJ6D78xBm5_0iNNgoB9kIfUweVPrcquez3KL0LLFR3Sa88WA2a5-rVmjpQZBa_I8K4mV2EbnJLZIca8suHEk8l9PRfjbawPg2rRCZIzqgNzrrjfkn8pgPP9_22xCPDQectq1XpHGf4XZxGz6s3InNl6dXvbEo4bry-g2C6gZKutLUjT1L1p6LRkA',
    desc: 'Reinforced oak core with forged iron boss. Absorbs glancing blows without obscuring opponent wind-ups.',
    stats: {
      reach: '0.65 m',
      windup: '180 ms',
      parry: '280 ms',
      recovery: '200 ms',
    },
  },
  {
    id: 'ironbound-buckler',
    category: 'shields',
    name: 'Ironbound Buckler',
    classLabel: 'Light · Parry Focus',
    rarity: 'epic',
    owned: false,
    equipped: false,
    price: 950,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBZDE_rHa1f9b_4Dp_Il819SeU7i-sO9hYaoUYlfDAiMgEna0XI1FrhH5LTba9E2Xj95r8GZCAJ6D78xBm5_0iNNgoB9kIfUweVPrcquez3KL0LLFR3Sa88WA2a5-rVmjpQZBa_I8K4mV2EbnJLZIca8suHEk8l9PRfjbawPg2rRCZIzqgNzrrjfkn8pgPP9_22xCPDQectq1XpHGf4XZxGz6s3InNl6dXvbEo4bry-g2C6gZKutLUjT1L1p6LRkA',
    desc: 'Compact dueling buckler tuned for active riposte windows and minimal stamina drain on deflection.',
    stats: {
      reach: '0.45 m',
      windup: '140 ms',
      parry: '320 ms',
      recovery: '160 ms',
    },
  },
  {
    id: 'brigandine-coat',
    category: 'armor',
    name: 'Crucible Brigandine',
    classLabel: 'Medium · Cosmetics',
    rarity: 'epic',
    owned: true,
    equipped: true,
    price: 0,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBZDE_rHa1f9b_4Dp_Il819SeU7i-sO9hYaoUYlfDAiMgEna0XI1FrhH5LTba9E2Xj95r8GZCAJ6D78xBm5_0iNNgoB9kIfUweVPrcquez3KL0LLFR3Sa88WA2a5-rVmjpQZBa_I8K4mV2EbnJLZIca8suHEk8l9PRfjbawPg2rRCZIzqgNzrrjfkn8pgPP9_22xCPDQectq1XpHGf4XZxGz6s3InNl6dXvbEo4bry-g2C6gZKutLUjT1L1p6LRkA',
    desc: 'Riveted dark-iron plates beneath waxed slate wool. Purely cosmetic; preserves identical hitboxes.',
    stats: {
      reach: 'Cosmetic',
      windup: '0 ms',
      parry: '0 ms',
      recovery: '0 ms',
    },
  },
  {
    id: 'ashen-patina',
    category: 'finishes',
    name: 'Ashen Steel Finish',
    classLabel: 'Blade Patina',
    rarity: 'rare',
    owned: false,
    equipped: false,
    price: 650,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrACV_vPYqj47zsmLBAV_ro-HUk6R96HGDBRMKvGhkOMR1YXGNS6uDrISDO1fV5C5LYPy0AVhAvoK3qUJzQ09iGUzY4xhJVrnRjBHIeOq8lH8_TACdwONUqKUikQtaCtHStsWhT_9ouw_gTb5YH1QB42kywofzrepgTwWn3KTF6y4n8a0oUc8Bh-TJVfM5ivGgpMQDiAoaLiuGWSX3MzOBStKsvgs-Fn3ThgyUOsb3TnbaVIk4htHaG8OZvddSID',
    desc: 'Matte charcoal fuller treatment with heat-blued bevels for high-contrast arena visibility.',
    stats: {
      reach: 'Cosmetic',
      windup: '0 ms',
      parry: '0 ms',
      recovery: '0 ms',
    },
  },
];

export type NavSection = 'play' | 'armory' | 'dojo' | 'replays' | 'social' | 'settings';

export interface ArenaMode {
  id: string;
  name: string;
  format: string;
  ruleset: string;
  queueEstimate: string;
  activePlayers: number;
}

export const ARENA_MODES: ArenaMode[] = [
  {
    id: 'ranked-duel',
    name: 'Ranked 1v1 Crucible',
    format: 'Best of 5 Rounds · 120s',
    ruleset: 'Standard stamina rules, no gear stat scaling, MMR calibrated.',
    queueEstimate: '0:24',
    activePlayers: 412,
  },
  {
    id: 'brawl-2v2',
    name: 'Iron Courtyard 2v2',
    format: 'Best of 3 Rounds · Team',
    ruleset: 'Shared lane swaps with active friendly collision and parry assists.',
    queueEstimate: '0:42',
    activePlayers: 196,
  },
  {
    id: 'tournament-gauntlet',
    name: 'Evening Gauntlet',
    format: '8-Player Single Elimination',
    ruleset: 'Locked single loadout per bracket. Winner earns 350 Crowns.',
    queueEstimate: '1:15',
    activePlayers: 88,
  },
];

export interface DojoDrill {
  id: string;
  name: string;
  focus: string;
  windowTarget: string;
  bestStreak: number;
  description: string;
}

export const DOJO_DRILLS: DojoDrill[] = [
  {
    id: 'parry-cadence',
    name: 'Active Riposte Cadence',
    focus: 'Parry Window Timing',
    windowTarget: '220 ms',
    bestStreak: 14,
    description: 'Read high-stance shoulder feints and counter within the active deflection frame.',
  },
  {
    id: 'chamber-feint',
    name: 'Crucible Feint Punish',
    focus: 'Wind-up Tell Recognition',
    windowTarget: '380 ms',
    bestStreak: 9,
    description: 'Distinguish committed overhead strikes from late-cancel feints under fatigue.',
  },
  {
    id: 'footwork-spacing',
    name: 'Reach Edge Spacing',
    focus: '1.45 m Tip Control',
    windowTarget: '1.45 m',
    bestStreak: 21,
    description: 'Hold outer blade arc to force opponent whiffs and punish recovery frames.',
  },
];

export interface ReplayEntry {
  id: string;
  opponent: string;
  opponentRank: string;
  arena: string;
  result: 'Victory' | 'Defeat';
  score: string;
  duration: string;
  weaponUsed: string;
  parryRate: string;
  playedAt: string;
  rounds: { round: number; outcome: 'W' | 'L'; duration: string; keyMoment: string }[];
}

export const INITIAL_REPLAYS: ReplayEntry[] = [
  {
    id: 'rep-1042',
    opponent: 'Soren_K',
    opponentRank: 'Gold I · 1,610',
    arena: 'Ashgate Bastion',
    result: 'Victory',
    score: '3 – 1',
    duration: '04:18',
    weaponUsed: "Valen's Bastard Sword",
    parryRate: '68%',
    playedAt: '18m ago',
    rounds: [
      { round: 1, outcome: 'W', duration: '00:54', keyMoment: 'Riposte after high-guard feint' },
      { round: 2, outcome: 'L', duration: '01:12', keyMoment: 'Stamina break on overhead cleave' },
      { round: 3, outcome: 'W', duration: '01:03', keyMoment: 'Tip-range punish at 1.45 m' },
      { round: 4, outcome: 'W', duration: '01:09', keyMoment: 'Double deflection into riposte' },
    ],
  },
  {
    id: 'rep-1041',
    opponent: 'Mira_Vex',
    opponentRank: 'Gold III · 1,705',
    arena: 'Foundry Pit',
    result: 'Defeat',
    score: '2 – 3',
    duration: '05:41',
    weaponUsed: 'Nordic Arming Sword',
    parryRate: '54%',
    playedAt: '1h ago',
    rounds: [
      { round: 1, outcome: 'W', duration: '01:02', keyMoment: 'Counter-slash during lane swap' },
      { round: 2, outcome: 'L', duration: '01:18', keyMoment: 'Missed buckler parry window' },
      { round: 3, outcome: 'W', duration: '01:05', keyMoment: 'Fast 290 ms interrupt' },
      { round: 4, outcome: 'L', duration: '01:08', keyMoment: 'Cornered on foundry grate' },
      { round: 5, outcome: 'L', duration: '01:08', keyMoment: 'Exhaustion guard crush' },
    ],
  },
  {
    id: 'rep-1040',
    opponent: 'Torvald_99',
    opponentRank: 'Gold II · 1,635',
    arena: 'Sunken Keep',
    result: 'Victory',
    score: '3 – 0',
    duration: '03:12',
    weaponUsed: "Valen's Bastard Sword",
    parryRate: '76%',
    playedAt: '3h ago',
    rounds: [
      { round: 1, outcome: 'W', duration: '00:58', keyMoment: 'Clean opening parry + riposte' },
      { round: 2, outcome: 'W', duration: '01:04', keyMoment: 'Baited 440 ms axe wind-up' },
      { round: 3, outcome: 'W', duration: '01:10', keyMoment: 'Flawless stamina management' },
    ],
  },
];

export interface FriendEntry {
  id: string;
  handle: string;
  initials: string;
  rank: string;
  status: 'Online' | 'In Match' | 'In Dojo' | 'Offline';
  activity: string;
}

export const INITIAL_FRIENDS: FriendEntry[] = [
  {
    id: 'f-1',
    handle: 'Aldric_H',
    initials: 'AH',
    rank: 'Gold III · 1,710 MMR',
    status: 'Online',
    activity: 'In Armory',
  },
  {
    id: 'f-2',
    handle: 'Freya_S',
    initials: 'FS',
    rank: 'Platinum I · 1,820 MMR',
    status: 'In Match',
    activity: 'Ranked 1v1 · Round 3',
  },
  {
    id: 'f-3',
    handle: 'Bram_Iron',
    initials: 'BI',
    rank: 'Gold I · 1,590 MMR',
    status: 'In Dojo',
    activity: 'Parry Cadence Drill',
  },
  {
    id: 'f-4',
    handle: 'Cassian_D',
    initials: 'CD',
    rank: 'Silver III · 1,460 MMR',
    status: 'Offline',
    activity: 'Last seen 6h ago',
  },
];
