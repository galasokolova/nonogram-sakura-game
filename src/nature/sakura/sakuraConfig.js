export const sakuraConfig = {
  seed: 2407,

  barkColor: [43, 40, 37],

  mainBranches: [
    {
      id: 'upper',
      start: { x: -0.05, y: 0.16 },
      control1: { x: 0.02, y: 0.08 },
      control2: { x: 0.1, y: 0.02 },
      end: { x: 0.18, y: 0.04 },
      startWidth: 0.032,
      endWidth: 0.028,
    },
    {
      id: 'left',
      start: { x: -0.04, y: 0.43 },
      control1: { x: 0.01, y: 0.37 },
      control2: { x: 0.04, y: 0.35 },
      end: { x: 0.08, y: 0.36 },
      startWidth: 0.024,
      endWidth: 0.021,
    },
    {
      id: 'lower',
      start: { x: -0.05, y: 0.94 },
      control1: { x: 0.01, y: 0.86 },
      control2: { x: 0.07, y: 0.81 },
      end: { x: 0.12, y: 0.82 },
      startWidth: 0.028,
      endWidth: 0.024,
    },
  ],
};
