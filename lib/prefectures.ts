import prefecturesData from "../data/prefectures.json"
import type { DishItem } from "../types/dish"
import { allDishes } from "./dishes"
import { regionLabel } from "./region"

export type Prefecture = {
  slug: string
  name: string
  // 地方（例: 北海道・東北）
  region: string
  intro: string
  // 一覧の先頭で紹介する代表的な料理
  signatureDishIds: string[]
}

export const LOCAL_FOOD_PATH = "/local-food/"

export const allPrefectures: Prefecture[] = prefecturesData

export const prefecturePath = (slug: string) => `${LOCAL_FOOD_PATH}${slug}/`

export const prefectureBySlug = (slug: string) =>
  allPrefectures.find((p) => p.slug === slug)

export const prefectureByName = (name: string) =>
  allPrefectures.find((p) => p.name === name)

/** 「日本（山形県）」「日本（山形県 鶴岡市）」→ 山形県。都道府県を含まない地域は undefined */
export function prefectureForRegionLabel(
  label: string
): Prefecture | undefined {
  const name = label.match(/^日本（([^ ）]+)/)?.[1]
  return name ? prefectureByName(name) : undefined
}

const dishesByPrefecture = new Map<string, DishItem[]>(
  allPrefectures.map((p) => [
    p.slug,
    allDishes.filter((d) =>
      d.regions.some(
        (r) => prefectureForRegionLabel(regionLabel(r))?.slug === p.slug
      )
    ),
  ])
)

export const dishesForPrefecture = (p: Prefecture): DishItem[] =>
  dishesByPrefecture.get(p.slug) ?? []

export const localFoodDishCount = new Set(
  [...dishesByPrefecture.values()].flat().map((d) => d.id)
).size

export function signatureDishes(p: Prefecture): DishItem[] {
  const dishes = dishesForPrefecture(p)
  return p.signatureDishIds.map((id) => {
    const dish = dishes.find((d) => d.id === id)
    if (!dish)
      throw new Error(
        `prefectures.json: "${p.name}" の signatureDishIds "${id}" が存在しないか、regions に${p.name}がありません`
      )
    return dish
  })
}

export const prefectureRegions = [
  ...new Set(allPrefectures.map((p) => p.region)),
].map((region) => ({
  region,
  prefectures: allPrefectures.filter((p) => p.region === region),
}))

/** 一覧用の短い料理名。末尾の読み仮名「（ひっつみ）」と都道府県名「（山形県）」を省く */
export function shortDishName(name: string): string {
  return name
    .trim()
    .replace(/（[ぁ-んァ-ヶー／（）・、\s]+）$/, "")
    .replace(/（[^（）]+[都道府県]）$/, "")
}

type DishGroup = {
  id: string
  label: string
  name?: RegExp
  tags?: string[]
}

// 料理の形で決まる分類。料理名、タグの順に判定し、先に書いたものを優先
const FORM_GROUPS: DishGroup[] = [
  {
    id: "soup",
    label: "鍋・汁物",
    name: /汁|鍋|雑煮|すき焼|おでん|水炊き/,
    tags: ["鍋料理", "スープ"],
  },
  {
    id: "noodle",
    label: "麺・粉もの",
    name: /そば|蕎麦|うどん|饂飩|そうめん|素麺|ラーメン|ちゃんぽん|麺|にゅうめん|ほうとう|ひっつみ|はっと|おやき|お好み焼|たこ焼|明石焼|ねぎ焼|どんどん焼|じり焼|じりやき|もんじゃ|ぎゅうてん|タシ[ャヤ]ー|ヒラヤーチー/,
    tags: ["麺料理"],
  },
  {
    id: "rice",
    label: "ご飯・寿司",
    name: /[すず]し$|[すず]し[／/（]|寿司|鮓|めし|飯|ごはん|ご飯|丼|粥|がゆ|おこわ|おにぎり|むすび|ジューシー|鉄砲巻き|ぴょう巻き|ばってら/,
    tags: ["ご飯もの"],
  },
  {
    id: "sweets",
    label: "餅・菓子",
    name: /餅|もち|団子|だんご|まんじゅう|饅頭|ようかん|羊かん|羊羹|菓子|かるかん|外郎|げたんは|アンダーギー|やせうま|タルト|セーキ|がんづき|かんざらし|ゆべし|柚餅子|干し柿|枯露柿|しんごろう/,
    tags: ["菓子", "デザート"],
  },
  {
    id: "pickles",
    label: "漬物・なます",
    name: /漬|づけ|なます|膾|いかにんじん/,
  },
]

// 形で決まらない料理は主な食材で分ける
const INGREDIENT_BASED_GROUPS: DishGroup[] = [
  {
    id: "seafood",
    label: "魚介料理",
    name: /鯉|鯨|くじら|ふぐ|ふく刺し|ガニ|いか|鮎|あゆ|カレイ|めひかり|あんこう|ルイベ|ししゃも|鯖|ぼうたら|モロ|さがんぼ|かすべ|さんが焼き|きびなご|黒はんぺん/,
    tags: ["魚介", "貝類"],
  },
  {
    id: "meat",
    label: "肉料理",
    name: /馬刺し|ラフテー|ティビチ|ミミガー|ミヌダル|血イリチー|ひきずり|ステーキ|やきとり|せんざんき|骨かじり|豚骨/,
    tags: ["牛肉", "豚肉", "鶏肉", "羊肉", "ジビエ"],
  },
  {
    id: "vegetable",
    label: "野菜・豆料理",
    name: /豆腐|こんにゃく|いも|芋|干瓢|湯[波葉]|イリチー|シリシリ|しろ菜|黄ニラ|わけぎ|ひじき|れんこん|くわい/,
    tags: ["野菜", "豆類", "きのこ"],
  },
]

const INGREDIENT_GROUP = { id: "ingredient", label: "特産の食材・飲み物" }
const OTHER_GROUP = { id: "other", label: "その他の名物" }

// 料理名やタグでは正しく分けられない料理の個別指定
const GROUP_OVERRIDES: Record<string, string[]> = {
  soup: [
    "hittsumi-aomori",
    "iriyaki-nagasaki",
    "junjun-shiga",
    "sakana-no-jifu-mie",
    "46-2-nagasaki",
  ],
  noodle: [
    "35-16-kanagawa",
    "usuyaki-yama-nashi",
    "taipiien-kumamoto",
    "32-1-gunma",
    "tarashi-yaki-saitama",
    "yanagibatto-iwate",
    "kakke-aomori",
    "46-6-nagasaki",
    "neji-azuki-boto-saitama",
    "28-20-iwate",
    "nira-senbei-nagano",
  ],
  rice: [
    "41-6-okayama",
    "44-27-tokushima",
    "gonjuu-chiba",
    "mago-chazuke-shizuoka",
    "bokkake-fukui",
    "44-15-tokushima",
    "44-16-tokushima",
    "yangome-chiba",
    "kakimaze-mie",
    "42-22-hiroshima",
    "42-6-hiroshima",
  ],
  sweets: [
    "asazuke-akita",
    "33-5-saitama",
    "anbin-yama-nashi",
    "44-7-tokushima",
    "keiran-somen",
    "anbo-niigata",
    "sankaku-chimaki-niigata",
  ],
  pickles: [
    "hoshigakinamasu-saga",
    "namagusa-kouko-niigata",
    "iburigakko-akita",
    "sushiko-aomori",
  ],
  seafood: [
    "41-16-okayama",
    "iwashi-dango",
    "paitayaki-ibaraki",
    "ika-menchi-aomori",
    "kaiyaki-miso-aomori",
    "taranokoiri-akita",
    "namerou-chiba",
    "fukano-yu-zarashi-ehime",
    "ebiten-ehime",
    "tsumireni-shimane",
    "unagi-dofu-shimane",
    "irukanomisoni-shizuoka",
    "36-13-shizuoka",
    "hasu-gyoden-shiga",
    "ebimame-shiga",
    "isaza-mame",
    "44-28-tokushima",
    "mushidai-kochi",
    "obiten-miyazaki",
    "obi-ten",
    "toufu-chikuwa",
    "hansuke-dofu",
    "39-6-osaka",
    "kirasumameshi-oita",
    "izumiya-ehime",
    "nousaba-fukuoka",
    "waninosashimi-hiroshima",
    "onomino-sashimi-wakayama",
    "igamino-nitsuke-wakayama",
    "iidakononitsuke-okayama",
    "nameta-gareino-nitsuke-miyagi",
    "sawaranokobujime-ishikawa",
    "kushiasari-aichi",
  ],
  meat: [
    "35-6-kanagawa",
    "jibuni",
    "kujirano-tare-chiba",
    "kappo-dori-miyazaki",
    "jidori-no-miso-koro-bakashi-miyazaki",
    "butaae-kumamoto",
    "nikudofu-kyoto",
  ],
  vegetable: [
    "32-10-gunma",
    "nigui-fukuoka",
    "noppe-niigata",
    "shiozuke-takenoko-no-tenpura-chiba",
    "tsukemonomisoni-gifu",
    "fukumen-ehime",
    "shimotsukare-ibaraki",
    "shimotukare-ibaraki",
    "shimotsukare-tochigi",
    "sumitsukare-gunma",
    "sumitsukare-saitama",
    "sumi-tsukare-chiba",
    "nishime-miyazaki",
    "30-11-fukushima",
    "sansho-no-ha-no-tsukudani",
    "naberaa-nbushii-okinawa",
    "iragimun-okinawa",
    "46-14-nagasaki",
    "46-4-nagasaki",
    "42-3-hiroshima",
  ],
  other: ["miki-kagoshima", "chikko-tofu-chiba", "hoobamiso-gifu"],
}

const overriddenGroupId = new Map(
  Object.entries(GROUP_OVERRIDES).flatMap(([groupId, ids]) =>
    ids.map((id) => [id, groupId] as const)
  )
)

function groupIdOf(dish: DishItem): string {
  if (dish.category !== "料理" && dish.category !== "デザート")
    return INGREDIENT_GROUP.id
  const overridden = overriddenGroupId.get(dish.id)
  if (overridden) return overridden
  const name = shortDishName(dish.name)
  const find = (groups: DishGroup[]) =>
    groups.find((g) => g.name?.test(name)) ??
    groups.find((g) => g.tags?.some((t) => dish.tags.includes(t)))
  const group = find(FORM_GROUPS) ?? find(INGREDIENT_BASED_GROUPS)
  return group?.id ?? OTHER_GROUP.id
}

/** 料理の種類ごとにまとめる（空のグループは除く） */
export function groupLocalDishes(dishes: DishItem[]) {
  return [
    ...FORM_GROUPS,
    ...INGREDIENT_BASED_GROUPS,
    OTHER_GROUP,
    INGREDIENT_GROUP,
  ]
    .map(({ id, label }) => ({
      id,
      label,
      dishes: dishes.filter((d) => groupIdOf(d) === id),
    }))
    .filter((g) => g.dishes.length > 0)
}
