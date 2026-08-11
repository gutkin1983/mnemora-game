/** Story & readability bible — English only.
 * Inspired by original Revoxel (TechWorld corp, net-runner arch hero, city robots)
 * but clearer fantasy + room-shooter loop (auto-aim, drafts, room clear).
 *
 * Retention: each stage is a micro-mission (scenario), not a cloned room.
 */

export const LORE = {
  title: "MNEMORA",
  subtitle: "Net-Runner vs TechWorld",
  pitch:
    "You are APEX — a net-runner archer. TechWorld flooded the city with killer robots. Every room is a new mission: swarms, sniper nests, glass wars, vaults. Clear, draft, push deeper.",

  hero: {
    id: "apex",
    name: "APEX",
    role: "Main Hero · Net-Runner Archer",
    weapon: "Pulse Rail",
    weaponDesc: "Auto-locks nearest enemy. Fire while you move (one thumb).",
    goal: "Expose TechWorld. Survive shifting city ops.",
  },

  villain: {
    corp: "TechWorld Corp",
    bossName: "OVERLORD UNIT",
    bossRole: "Main Boss · Corp Executioner",
    bossDesc: "Anchors every 5th stage. Multi-phase pressure + escorts.",
  },

  scenarios: [
    { id: "swarm", name: "SWARM SIGNAL", hook: "Volume over power — AoE fantasizes" },
    { id: "sniper_nest", name: "SNIPER NEST", hook: "Cover literacy" },
    { id: "glass_war", name: "GLASS WAR", hook: "High risk, high skill" },
    { id: "assassin_guild", name: "ASSASSIN GUILD", hook: "Dash threat" },
    { id: "elemental_storm", name: "ELEMENTAL STORM", hook: "Status stack" },
    { id: "horde_gate", name: "HORDE GATE", hook: "Density climax" },
    { id: "treasure_vault", name: "TREASURE VAULT", hook: "Dopamine chest" },
    { id: "overlord", name: "OVERLORD", hook: "Session boss" },
  ],

  enemies: {
    runner: { name: "Slash Drone", role: "Rusher", threat: "Charges you" },
    assassin: { name: "Shade", role: "Dasher", threat: "Gap closer" },
    shooter: { name: "Gun Bot", role: "Ranged", threat: "Shoots from range" },
    sniper: { name: "Rail Pike", role: "Sniper", threat: "Long pierce shots" },
    turret: { name: "Sentry Pod", role: "Turret", threat: "Fixed gun nest" },
    drone: { name: "Skimmer", role: "Flyer", threat: "Circles and dives" },
    swarmling: { name: "Mites", role: "Swarm", threat: "Fragile pack" },
    tank: { name: "Bulwark", role: "Tank", threat: "Slow, thick armor" },
    brute: { name: "Brute", role: "Shotgun", threat: "Spread maul" },
    grenadier: { name: "Bomber", role: "Artillery", threat: "Lobbing mortars" },
    frost: { name: "Frost", role: "Support", threat: "Ice slow" },
    pyro: { name: "Pyro", role: "Caster", threat: "Flame arcs" },
    shaman: { name: "Shaman", role: "Support", threat: "Acid DoT" },
    elite: { name: "Elite Guard", role: "Elite", threat: "Tough mini-boss" },
    boss: { name: "OVERLORD", role: "Boss", threat: "Stage ruler" },
  } as Record<string, { name: string; role: string; threat: string }>,

  howToPlay: [
    { title: "MOVE", body: "Drag left thumb — walk. Auto-aim fires for you." },
    { title: "READ THE OPS", body: "Each stage is a named mission — tactics change." },
    { title: "UPGRADE", body: "Level up → pick 1 of 3 weapon / combat mods." },
    { title: "CLEAR", body: "Kill all robots → next mission. Vaults every 3 · Boss every 5." },
    { title: "STICKY LOOP", body: "Daily scenario bias + difficulty adapts to how you play." },
  ],

  bonusTypes: [
    { name: "Weapon Mods", examples: "Multishot, Pierce, Rapid Fire, Orbit Blades" },
    { name: "Defense", examples: "Nano Armor, Med-Patch, Shield, Reflect" },
    { name: "Utility", examples: "Loot Magnet, Dash Boots, Crit Matrix" },
    { name: "Meta", examples: "Hangar upgrades + skins between runs" },
  ],
} as const;

export function enemyLabel(kind: string) {
  return LORE.enemies[kind] ?? { name: kind, role: "Hostile", threat: "Attacks you" };
}
