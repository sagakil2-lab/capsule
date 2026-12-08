/* ---------------- 계통 전용 스킬 · 전직 직업 개별 스킬 ----------------
   견습(1단계)은 직업 기본 스킬(JOBS[job].sk)을 씁니다.
   첫 전직(2단계)에서 계통(A/B)을 고르면 기본 스킬이 '계통 전용 스킬'로 바뀌고,
   전직할 때마다 그 직업만의 개별 스킬을 하나씩 더 배웁니다 (이전 단계 스킬은 유지).
     2단계 sk : 계통 전용 액티브 스킬 (쿨타임마다 사용)
     4단계 p  : 패시브 (항상 적용)
     7단계 e  : 액티브 강화
     10단계 u : 궁극기 (전투마다 1번, 조건이 되면 자동 발동)
   ico 는 그림이 없을 때 쓰는 이모지, 그림은 assets/img/skill_<k>.webp 가 있으면 자동으로 씁니다.
   실제 동작은 js/08_battle.js 의 pathSkill · ultSkill 과 hit/heal 훅에 있습니다. */
const PSK={
 soldierA:{
  sk:{k:'taunt',n:'수호의 함성',cd:7,ico:'📣',d:'주변 적을 3초 동안 도발해 자신만 공격하게 하고, 최대 체력 20%의 보호막을 얻습니다.'},
  p:{k:'aura',n:'신성한 방패',ico:'🛡️',d:'주변 아군이 받는 피해 -12%.'},
  e:{k:'skyguard',n:'천공의 수호',ico:'🪽',d:'수호의 함성이 아군 전체에 최대 체력 8%의 보호막을 함께 씌웁니다.'},
  u:{k:'wall',n:'불멸의 성벽',ico:'🏰',d:'체력이 30% 아래로 떨어지면 4초 동안 무적이 되고, 아군 전체가 받는 피해 -30%.'}},
 soldierB:{
  sk:{k:'whirl',n:'회전베기',cd:6,ico:'🌀',d:'주변 적 모두에게 공격력 ×1.6 피해를 주고, 입힌 피해의 30%를 회복합니다.'},
  p:{k:'bloodlust',n:'피의 열기',ico:'🩸',d:'잃은 체력에 비례해 공격력 증가 (체력이 바닥에 가까울수록 최대 +40%).'},
  e:{k:'dragonleap',n:'용의 회오리',ico:'🐉',d:'회전베기 범위 +50%, 맞은 적을 1초 기절시킵니다.'},
  u:{k:'roar',n:'전장의 포효',ico:'🦁',d:'전투 4초 후 발동. 10초 동안 공격 속도 +50%, 흡혈 +20%.'}},
 archerA:{
  sk:{k:'aim',n:'조준 사격',cd:6.5,ico:'🎯',d:'체력이 가장 높은 적을 조준해 방어를 무시하는 공격력 ×4.2 피해를 줍니다.'},
  p:{k:'hawkeye',n:'약점 포착',ico:'👁️',d:'체력 50% 이하인 적에게 치명타 확률 +25%.'},
  e:{k:'divine',n:'신궁의 숨결',ico:'💨',d:'조준 사격으로 적을 처치하면 쿨타임이 절반으로 줄어듭니다.'},
  u:{k:'starshot',n:'유성 화살',ico:'☄️',d:'전투 4초 후 발동. 보스(없으면 체력이 가장 높은 적)에게 방어 무시 ×9 피해, 주변에 ×2 폭발.'}},
 archerB:{
  sk:{k:'rain',n:'화살비',cd:6,ico:'🌧️',d:'2.4초 동안 무작위 적에게 화살 8발을 퍼붓습니다 (발당 공격력 ×0.6).'},
  p:{k:'double',n:'연속 사격',ico:'🏹',d:'일반 공격 시 25% 확률로 화살 1발을 더 쏩니다 (×0.6).'},
  e:{k:'gale',n:'질풍의 화살',ico:'🍃',d:'화살비에 맞은 적이 1.5초 동안 둔화됩니다.'},
  u:{k:'storm',n:'폭풍의 눈',ico:'🌪️',d:'전투 4초 후 발동. 6초 동안 공격 속도 2배, 일반 공격이 적 2명을 동시에 맞힙니다.'}},
 mageA:{
  sk:{k:'flame',n:'작열 화염구',cd:6.5,ico:'🔥',d:'적이 몰린 곳에 넓은 폭발 (공격력 ×1.6)을 일으키고, 3초 동안 화상 피해를 줍니다.'},
  p:{k:'ember',n:'불씨',ico:'🎇',d:'화상 입은 적이 쓰러지면 폭발해 주변 적에게 공격력 ×0.8 피해.'},
  e:{k:'twin',n:'쌍화룡',ico:'🐲',d:'작열 화염구를 다른 무리에 1발 더 발사합니다 (위력 70%).'},
  u:{k:'sun',n:'태양 낙하',ico:'☀️',d:'전투 4.5초 후 발동. 모든 적에게 공격력 ×2.4 피해와 화상.'}},
 mageB:{
  sk:{k:'frost',n:'서리 폭풍',cd:6.5,ico:'❄️',d:'적이 몰린 곳에 공격력 ×1.1 피해를 주고 1.6초 동안 빙결시킵니다 (보스는 짧게).'},
  p:{k:'chain',n:'연쇄 번개',ico:'⚡',d:'일반 공격이 주변 적 2명에게 튕깁니다 (×0.5).'},
  e:{k:'shatter',n:'얼음 깨기',ico:'💎',d:'서리 폭풍에 맞은 적은 3초 동안 모든 아군에게 받는 피해 +25%.'},
  u:{k:'elemental',n:'원소 폭주',ico:'🌈',d:'전투 4.5초 후 발동. 모든 적을 2.5초 빙결시킨 뒤 낙뢰로 공격력 ×1.8 피해.'}},
 priestA:{
  sk:{k:'spring',n:'생명의 샘',cd:7,ico:'⛲',d:'아군 전체를 공격력 ×1.8만큼 회복하고, 4초 동안 초당 최대 체력 3%를 회복시킵니다.'},
  p:{k:'overheal',n:'축복의 손길',ico:'🤲',d:'넘친 치유량의 50%가 보호막이 됩니다 (최대 체력 20%까지).'},
  e:{k:'purify',n:'성스러운 정화',ico:'🕊️',d:'생명의 샘이 아군의 중독·화상·둔화·기절을 없앱니다.'},
  u:{k:'angel',n:'천사의 강림',ico:'👼',d:'아군이 처음 쓰러지면 체력 50%로 부활시킵니다. 아군 체력이 35% 아래로 떨어지면 대신 전체 체력 40% 회복.'}},
 priestB:{
  sk:{k:'judge',n:'심판의 빛',cd:6.5,ico:'🔆',d:'공격력이 가장 높은 적에게 공격력 ×3 피해, 입힌 피해의 40%만큼 가장 다친 아군 2명을 회복.'},
  p:{k:'brand',n:'정화의 낙인',ico:'✴️',d:'공격한 적에게 4초 동안 낙인 — 낙인 찍힌 적은 모든 아군에게 받는 피해 +10%.'},
  e:{k:'execute',n:'빛의 집행',ico:'⚖️',d:'심판의 빛이 낙인 찍힌 모든 적에게 함께 내려칩니다 (×1.2).'},
  u:{k:'final',n:'최후의 심판',ico:'📯',d:'전투 4.5초 후 발동. 체력 20% 이하 일반 적은 즉시 소멸, 나머지 적에게 공격력 ×2.2 피해.'}},
 rogueA:{
  sk:{k:'ambush',n:'그림자 습격',cd:5,ico:'🗡️',d:'체력이 가장 낮은 적 뒤로 이동해 공격력 ×3.2 치명타. 처치하면 1.5초 은신하고 쿨타임이 절반이 됩니다.'},
  p:{k:'exec',n:'처형',ico:'💀',d:'체력 30% 이하인 적에게 주는 피해 +35%.'},
  e:{k:'venom',n:'맹독 칼날',ico:'🧪',d:'그림자 습격에 맞은 적이 4초 동안 중독됩니다 (초당 공격력 ×0.4).'},
  u:{k:'dance',n:'그림자 난무',ico:'🌑',d:'전투 4초 후 발동. 무작위 적 5명을 차례로 순간이동해 베어냅니다 (각 ×2 치명타).'}},
 rogueB:{
  sk:{k:'blades',n:'칼날 폭풍',cd:5,ico:'⚔️',d:'가장 가까운 적을 6번 연속 베어냅니다 (각 ×0.55, 입힌 피해의 15% 회복).'},
  p:{k:'steal',n:'훔치기',ico:'💰',d:'이 영웅이 처치한 적은 금화를 50% 더 떨어뜨립니다.'},
  e:{k:'mirage',n:'환영 반격',ico:'👥',d:'공격을 회피하면 즉시 반격합니다 (공격력 ×1).'},
  u:{k:'kings',n:'왕의 몫',ico:'👑',d:'전투 4초 후 발동. 6초 동안 모든 공격이 치명타, 공격 속도 +30%.'}},
 astroA:{
  sk:{k:'fate',n:'운명의 별',cd:9,ico:'🌟',d:'공격력이 가장 높은 아군 1명에게 6초 동안 모든 공격 치명타.'},
  p:{k:'omen',n:'별의 예언',ico:'🔮',d:'전투 시작 시 모든 적을 3초 동안 둔화시킵니다.'},
  e:{k:'destiny',n:'겹친 운명',ico:'✨',d:'운명의 별이 아군 2명에게 내려집니다.'},
  u:{k:'timestop',n:'시간 정지',ico:'⏳',d:'전투 3초 후 발동. 모든 적이 3초 동안 멈춥니다 (보스는 1.2초).'}},
 astroB:{
  sk:{k:'hymn',n:'성가의 축복',cd:9,ico:'🎶',d:'아군 전체 공격력 +24%, 공격 속도 +19%, 최대 체력 10% 보호막 (5초).'},
  p:{k:'cheer',n:'응원가',ico:'📯',d:'축복받은 아군은 초당 최대 체력 1%를 회복합니다.'},
  e:{k:'chorus',n:'별빛 합창',ico:'🎼',d:'축복 지속 시간 5초 → 8초.'},
  u:{k:'symphony',n:'별의 교향곡',ico:'🎻',d:'전투 5초 후 발동. 아군 전체 스킬 쿨타임 즉시 초기화, 6초 동안 공격력 +30%.'}}
};
/* 단계 → 스킬 칸 */
const PSK_SLOT=[['sk',2,'계통 스킬'],['p',4,'패시브'],['e',7,'스킬 강화'],['u',10,'궁극기']];
const pskOf=u=>u&&u.path&&!u.job2&&u.tier>=2?PSK[u.job+u.path]:null;
/* 이 영웅이 배운 스킬 목록 [{slot,stage,label,s,on}] */
function pskList(job,path,tier){const P=PSK[job+path];if(!P)return[];return PSK_SLOT.map(([k,stg,lb],i)=>({slot:k,stage:stg,label:lb,cls:TREE[job][path].st[i],s:P[k],on:tier>=stg}))}
/* 스킬 목록 HTML. mini=true 면 아이콘+이름만 (설명은 툴팁) */
function pskHtml(job,path,tier,mini){return`<div class="pskl${mini?' mini':''}">${pskList(job,path,tier).map(x=>{const tip=qa('<b>'+x.s.n+'</b> · '+x.label+(x.slot==='u'?' (전투마다 1번)':'')+'<br>'+x.s.d+'<br><span class=dim>'+x.cls+'에서 배움</span>');
  return`<div class="psk${x.on?' on':''} s-${x.slot}" data-tip="${tip}"><span class="pski">${IC('skill_'+x.s.k,x.s.ico)}</span><span class="pskt"><b>${x.s.n}</b> <i>${x.stage}단계 · ${x.label}${x.slot==='sk'?' · '+x.s.cd+(S.set.lang==='en'?'s':'초'):''}</i>${mini?'':`<span class="pskd">${x.s.d}</span>`}</span></div>`}).join('')}</div>`}

/* 영어 번역 */
Object.assign(I18N,{
"계통 스킬":"Path skill","패시브":"Passive","스킬 강화":"Skill upgrade","궁극기":"Ultimate","전투마다 1번":"Once per battle","전직 스킬":"Class skills","에서 배움":" unlocks",
"수호의 함성":"Guardian Shout","주변 적을 3초 동안 도발해 자신만 공격하게 하고, 최대 체력 20%의 보호막을 얻습니다.":"Taunts nearby enemies for 3s and gains a shield of 20% max HP.",
"신성한 방패":"Holy Shield","주변 아군이 받는 피해 -12%.":"Nearby allies take 12% less damage.",
"천공의 수호":"Sky Guard","수호의 함성이 아군 전체에 최대 체력 8%의 보호막을 함께 씌웁니다.":"Guardian Shout also shields all allies for 8% max HP.",
"불멸의 성벽":"Undying Wall","체력이 30% 아래로 떨어지면 4초 동안 무적이 되고, 아군 전체가 받는 피해 -30%.":"Below 30% HP: invulnerable for 4s and all allies take 30% less damage.",
"회전베기":"Whirlwind","주변 적 모두에게 공격력 ×1.6 피해를 주고, 입힌 피해의 30%를 회복합니다.":"Hits all nearby enemies for ATK ×1.6 and heals 30% of damage dealt.",
"피의 열기":"Bloodlust","잃은 체력에 비례해 공격력 증가 (체력이 바닥에 가까울수록 최대 +40%).":"ATK rises with missing HP (up to +40% near death).",
"용의 회오리":"Dragon Cyclone","회전베기 범위 +50%, 맞은 적을 1초 기절시킵니다.":"Whirlwind range +50% and stuns for 1s.",
"전장의 포효":"Battle Roar","전투 4초 후 발동. 10초 동안 공격 속도 +50%, 흡혈 +20%.":"After 4s: +50% attack speed and +20% lifesteal for 10s.",
"조준 사격":"Aimed Shot","체력이 가장 높은 적을 조준해 방어를 무시하는 공격력 ×4.2 피해를 줍니다.":"Shoots the highest-HP enemy for ATK ×4.2, ignoring defense.",
"약점 포착":"Weak Spot","체력 50% 이하인 적에게 치명타 확률 +25%.":"+25% crit chance vs enemies under 50% HP.",
"신궁의 숨결":"Archer's Breath","조준 사격으로 적을 처치하면 쿨타임이 절반으로 줄어듭니다.":"Aimed Shot kills halve its cooldown.",
"유성 화살":"Meteor Arrow","전투 4초 후 발동. 보스(없으면 체력이 가장 높은 적)에게 방어 무시 ×9 피해, 주변에 ×2 폭발.":"After 4s: ×9 armor-piercing shot at the boss (or highest-HP enemy), ×2 splash.",
"화살비":"Arrow Rain","2.4초 동안 무작위 적에게 화살 8발을 퍼붓습니다 (발당 공격력 ×0.6).":"Fires 8 arrows at random enemies over 2.4s (ATK ×0.6 each).",
"연속 사격":"Double Shot","일반 공격 시 25% 확률로 화살 1발을 더 쏩니다 (×0.6).":"25% chance for basic attacks to fire an extra arrow (×0.6).",
"질풍의 화살":"Gale Arrows","화살비에 맞은 적이 1.5초 동안 둔화됩니다.":"Arrow Rain slows enemies for 1.5s.",
"폭풍의 눈":"Eye of the Storm","전투 4초 후 발동. 6초 동안 공격 속도 2배, 일반 공격이 적 2명을 동시에 맞힙니다.":"After 4s: double attack speed and basic attacks hit 2 enemies for 6s.",
"작열 화염구":"Blazing Fireball","적이 몰린 곳에 넓은 폭발 (공격력 ×1.6)을 일으키고, 3초 동안 화상 피해를 줍니다.":"Large blast (ATK ×1.6) on the biggest group, burning for 3s.",
"불씨":"Embers","화상 입은 적이 쓰러지면 폭발해 주변 적에게 공격력 ×0.8 피해.":"Burning enemies explode on death for ATK ×0.8.",
"쌍화룡":"Twin Dragons","작열 화염구를 다른 무리에 1발 더 발사합니다 (위력 70%).":"Fires a second Blazing Fireball at another group (70% power).",
"태양 낙하":"Sunfall","전투 4.5초 후 발동. 모든 적에게 공격력 ×2.4 피해와 화상.":"After 4.5s: ATK ×2.4 to all enemies and burns them.",
"서리 폭풍":"Frost Storm","적이 몰린 곳에 공격력 ×1.1 피해를 주고 1.6초 동안 빙결시킵니다 (보스는 짧게).":"ATK ×1.1 on the biggest group and freezes for 1.6s (shorter on bosses).",
"연쇄 번개":"Chain Lightning","일반 공격이 주변 적 2명에게 튕깁니다 (×0.5).":"Basic attacks bounce to 2 nearby enemies (×0.5).",
"얼음 깨기":"Shatter","서리 폭풍에 맞은 적은 3초 동안 모든 아군에게 받는 피해 +25%.":"Enemies hit by Frost Storm take 25% more damage from all allies for 3s.",
"원소 폭주":"Elemental Surge","전투 4.5초 후 발동. 모든 적을 2.5초 빙결시킨 뒤 낙뢰로 공격력 ×1.8 피해.":"After 4.5s: freezes all enemies for 2.5s, then lightning for ATK ×1.8.",
"생명의 샘":"Wellspring","아군 전체를 공격력 ×1.8만큼 회복하고, 4초 동안 초당 최대 체력 3%를 회복시킵니다.":"Heals all allies for ATK ×1.8, then 3% max HP per second for 4s.",
"축복의 손길":"Blessed Touch","넘친 치유량의 50%가 보호막이 됩니다 (최대 체력 20%까지).":"50% of overhealing becomes a shield (up to 20% max HP).",
"성스러운 정화":"Holy Cleanse","생명의 샘이 아군의 중독·화상·둔화·기절을 없앱니다.":"Wellspring removes poison, burn, slow and stun.",
"천사의 강림":"Angel's Descent","아군이 처음 쓰러지면 체력 50%로 부활시킵니다. 아군 체력이 35% 아래로 떨어지면 대신 전체 체력 40% 회복.":"Revives the first fallen ally at 50% HP, or heals everyone 40% when an ally drops below 35%.",
"심판의 빛":"Judgment","공격력이 가장 높은 적에게 공격력 ×3 피해, 입힌 피해의 40%만큼 가장 다친 아군 2명을 회복.":"ATK ×3 to the strongest enemy; heals the 2 most hurt allies for 40% of it.",
"정화의 낙인":"Brand","공격한 적에게 4초 동안 낙인 — 낙인 찍힌 적은 모든 아군에게 받는 피해 +10%.":"Brands enemies for 4s: they take 10% more damage from all allies.",
"빛의 집행":"Execution of Light","심판의 빛이 낙인 찍힌 모든 적에게 함께 내려칩니다 (×1.2).":"Judgment also strikes every branded enemy (×1.2).",
"최후의 심판":"Final Judgment","전투 4.5초 후 발동. 체력 20% 이하 일반 적은 즉시 소멸, 나머지 적에게 공격력 ×2.2 피해.":"After 4.5s: non-boss enemies under 20% HP vanish; others take ATK ×2.2.",
"그림자 습격":"Shadow Ambush","체력이 가장 낮은 적 뒤로 이동해 공격력 ×3.2 치명타. 처치하면 1.5초 은신하고 쿨타임이 절반이 됩니다.":"Blinks to the weakest enemy for a ×3.2 crit. On kill: 1.5s stealth and half cooldown.",
"처형":"Execute","체력 30% 이하인 적에게 주는 피해 +35%.":"+35% damage to enemies under 30% HP.",
"맹독 칼날":"Venom Blade","그림자 습격에 맞은 적이 4초 동안 중독됩니다 (초당 공격력 ×0.4).":"Shadow Ambush poisons for 4s (ATK ×0.4 per second).",
"그림자 난무":"Shadow Dance","전투 4초 후 발동. 무작위 적 5명을 차례로 순간이동해 베어냅니다 (각 ×2 치명타).":"After 4s: blinks through 5 random enemies (×2 crit each).",
"칼날 폭풍":"Blade Storm","가장 가까운 적을 6번 연속 베어냅니다 (각 ×0.55, 입힌 피해의 15% 회복).":"Slashes the nearest enemy 6 times (×0.55 each, heals 15% of damage).",
"훔치기":"Steal","이 영웅이 처치한 적은 금화를 50% 더 떨어뜨립니다.":"Enemies killed by this hero drop 50% more gold.",
"환영 반격":"Mirage Counter","공격을 회피하면 즉시 반격합니다 (공격력 ×1).":"Counterattacks after dodging (ATK ×1).",
"왕의 몫":"King's Share","전투 4초 후 발동. 6초 동안 모든 공격이 치명타, 공격 속도 +30%.":"After 4s: every hit crits and +30% attack speed for 6s.",
"운명의 별":"Star of Fate","공격력이 가장 높은 아군 1명에게 6초 동안 모든 공격 치명타.":"The strongest ally crits on every hit for 6s.",
"별의 예언":"Star Omen","전투 시작 시 모든 적을 3초 동안 둔화시킵니다.":"Slows all enemies for 3s at battle start.",
"겹친 운명":"Twin Fates","운명의 별이 아군 2명에게 내려집니다.":"Star of Fate blesses 2 allies.",
"시간 정지":"Time Stop","전투 3초 후 발동. 모든 적이 3초 동안 멈춥니다 (보스는 1.2초).":"After 3s: all enemies freeze in time for 3s (bosses 1.2s).",
"성가의 축복":"Hymn of Blessing","아군 전체 공격력 +24%, 공격 속도 +19%, 최대 체력 10% 보호막 (5초).":"All allies: +24% ATK, +19% attack speed, 10% max HP shield (5s).",
"응원가":"Cheer Song","축복받은 아군은 초당 최대 체력 1%를 회복합니다.":"Blessed allies regenerate 1% max HP per second.",
"별빛 합창":"Starlight Chorus","축복 지속 시간 5초 → 8초.":"Blessing lasts 8s instead of 5s.",
"별의 교향곡":"Star Symphony","전투 5초 후 발동. 아군 전체 스킬 쿨타임 즉시 초기화, 6초 동안 공격력 +30%.":"After 5s: resets all allies' skill cooldowns and grants +30% ATK for 6s.",
"단계 · 계통 스킬 · ":" · Path skill · ","단계 · 패시브":" · Passive","단계 · 스킬 강화":" · Skill upgrade","단계 · 궁극기":" · Ultimate","(전투마다 1번)":"(once per battle)",
"첫 전직(2단계)에서 계통을 고르면 계통 전용 스킬로 바뀝니다":"Choosing a path at the first promotion (Rank 2) replaces this with a path skill",
"화상":"Burn","도발!":"Taunt!","무적":"Invulnerable","은신":"Stealth","반격":"Counter","소멸!":"Vanquished!"
});
/* v53 화면 문구 정리용 번역 */
Object.assign(I18N,{
 "· 끌어서 배치 · 겹치면 합성 ⓘ":"· drag to place · stack to merge ⓘ",
 "<b>배치 방법</b><br>가방의 영웅을 전장 왼쪽에 끌어다 놓으면 배치<br>같은 영웅끼리 겹치면 합성<br>전장의 영웅을 가방으로 끌면 해제":"<b>Placement</b><br>Drag a hero from the bag to the left side of the field to place it<br>Drop identical heroes on each other to merge<br>Drag a hero back to the bag to remove it",
 "강조된 단계에서 외형이 바뀝니다<br>🔒 표시는 아직 얻지 못한 캐릭터입니다":"Appearance changes at highlighted stages<br>🔒 marks characters you don't own yet",
 "🪙 골드로 노드를 배우고 강화합니다 ⓘ":"🪙 Learn and upgrade nodes with gold ⓘ",
 "<b>스킬트리</b><br>맨 위 5개에서 시작합니다<br>연결된 노드를 Lv.2(최대 1이면 Lv.1)까지 올리면 아래 노드가 열립니다<br>사용한 포인트 ":"<b>Skill Tree</b><br>Start from the top 5 nodes<br>Raise a linked node to Lv.2 (Lv.1 if max is 1) to unlock the nodes below<br>Points spent ",
 "🪙 골드로 유물을 삽니다 ⓘ":"🪙 Buy relics with gold ⓘ",
 "장비는 원정 안에서만 쓰이며 스테이지가 바뀌면 사라집니다<br>원정 중 <b>상인의 길</b>을 고르면 그 원정의 금화로 공·카드·큐브를 살 수 있습니다":"Gear is only used within an expedition and disappears when the stage changes<br>Pick the <b>Merchant's Path</b> during an expedition to buy balls, cards and cubes with that run's gold",
 "캡슐 확률 ⓘ":"Capsule odds ⓘ"," · 첫 3회 캐릭터 보장":" · first 3 pulls guarantee a hero",
 "<b>캡슐 내용 확률</b><br>캐릭터 ":"<b>Capsule contents</b><br>Hero ","<br>첫 3회는 캐릭터 보장":"<br>First 3 pulls guarantee a hero",
 "<b>미발동 시너지</b>":"<b>Inactive synergies</b>"
});
Object.assign(I18N,{'새 기능이 열렸습니다':'New Features Unlocked','성장 · 상인 · 직업 도감':'Growth · Merchant · Class Codex','원정에서 번 골드로 영구 능력을 올리고 유물을 삽니다.':'Spend gold from expeditions on permanent upgrades and relics.',
'같은 직업을 여러 명 편성하면 추가 효과가 발동합니다. 전장 위쪽 막대에서 확인하세요.':'Field several heroes of the same class to trigger bonus effects. Check the bar above the battlefield.',
'4·7·10라운드를 이기면 카드 3장 중 1장을 고릅니다. 효과는 원정 내내 유지됩니다.':'Win rounds 4, 7 and 10 to pick 1 of 3 cards. Effects last the whole expedition.',
'경로 선택':'Route Choice','라운드마다 두 갈래 길 중 하나를 고릅니다. 강한 적 대신 큰 보상, 상인 방문 같은 선택지가 있습니다.':'Choose one of two paths each round: tougher foes for bigger rewards, a merchant visit, and more.',
'위험한 캡슐':'Risky Capsules','이제 캡슐에서 적이나 빈 캡슐이 나올 수 있습니다. 공이 적을 때는 한 번 더 돌릴지 신중하게!':'Capsules can now contain enemies or nothing at all. Think twice before pulling when few balls remain!',
'캡슐과 적 처치로 장비를 얻습니다. 영웅에게 끌어다 놓거나 자동 버튼으로 장착하세요.':'Get gear from capsules and defeated foes. Drag it onto a hero or use Auto to equip.',
'라운드 보상 큐브로 가방 확장, 공 추가, 전직석 등을 삽니다.':'Spend round-reward cubes on bag space, extra balls, class stones and more.',
'3성 영웅을 짝 없이 바로 전직시킵니다. 라운드 승리와 큐브 상점에서 얻습니다.':'Promote a 3-star hero without a matching pair. Earned from round wins and the cube shop.'});
