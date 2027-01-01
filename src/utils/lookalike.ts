import { Lookalike, LOOKALIKE_QUESTIONS, LOOKALIKES, PAIR_TEXTS, PAIR_TITLES, TRAITS } from '../constants/lookalikes';

/** 고른 답(보기의 순서)으로 닮은꼴 국보를 찾는다. 성향마다 더 많이 고른 쪽을 따른다. */
export const lookalikeOf = (picks: number[]): Lookalike => {
  const isYes = (trait: (typeof TRAITS)[number]) => {
    const values = LOOKALIKE_QUESTIONS.flatMap(({ trait: asked, choices }, index) =>
      asked === trait ? [choices[picks[index]].value] : [],
    );
    return values.filter(Boolean).length * 2 > values.length;
  };
  return LOOKALIKES.find(({ traits }) => TRAITS.every((trait) => traits[trait] === isYes(trait)))!;
};

/** 두 국보를 닮은 사람들이 어떤 사이인지. 누가 먼저든 결과가 같다. */
export const pairOf = (a: Lookalike, b: Lookalike) => ({
  title: PAIR_TITLES[TRAITS.filter((trait) => a.traits[trait] === b.traits[trait]).length],
  texts: TRAITS.map((trait) => {
    const { yes, no, differ } = PAIR_TEXTS[trait];
    if (a.traits[trait] !== b.traits[trait]) return differ;
    return a.traits[trait] ? yes : no;
  }),
});
