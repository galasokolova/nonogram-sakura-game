export const config = {
  blockSize: 5,

  // Board dimensions
  screenPaddingX: 140,
  screenPaddingY: 180,
  minCellSize: 10,

  // Grid appearance
  gridColor: '#ad9d85',
  thickLine: 2,
  thinLine: 1,

  // Cell appearance
  cellPadding: 1,
  cellBorderAdjust: 2,
  colorFilled: '#3b342d',

  // Row and column highlighting
  highlight: {
    row: 'rgba(180, 154, 101, 0.19)',
    col: 'rgba(180, 154, 101, 0.19)',
  },

  // Numerical hints
  hint: {
    font: '12px Arial',
    color: '#3b342d',
    backgroundColor: 'rgba(223, 208, 185, 0.65)',
    borderColor: '#ad9d85',
    solvedColor: '#958b7c',
    cornerStrokeColor: '#ad9d85',
    lineWidth: 1,
  },

  // Cross symbols
  cross: {
    auto: {
      color: '#958b7c',
      lineWidth: 1,
    },

    manual: {
      color: '#3b342d',
      lineWidth: 1.5,
    },
  },

  // Dot symbol
  dot: {
    color: '#3b342d',
    radiusRatio: 1 / 6,
  },

  // Victory popup
  winPopup: {
    cellSize: 20,
    filledColor: '#3b342d',
    overlayColor: 'rgba(43, 40, 37, 0.6)',

    modal: {
      background: '#f5efe4',
      padding: '20px',
      borderRadius: '6px',
      boxShadow: '0 4px 20px rgba(43, 40, 37, 0.25)',
      gap: '12px',
    },

    button: {
      background: '#596b50',
      color: '#f5efe4',
      borderRadius: '4px',
      padding: '8px 16px',
      cursor: 'pointer',
    },
  },
};
