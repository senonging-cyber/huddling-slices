// 네모 점으로 그린 고양이. 한 글자가 점 하나다. #은 검정, L은 라임색 눈.
const BODY = [
  "............#....#..",
  "............##..##..",
  "............######..",
  "...........########.",
  "...........##L##L##.",
  "....###############.",
  "...################.",
  "...###############..",
  "...#############....",
];

type Dot = [x: number, y: number];

// 달리는 그림 네 장. drop은 몸이 아래로 내려온 칸 수다.
const RUN: { legs: string[]; tail: Dot[]; drop: number }[] = [
  {
    legs: ["..###........###....", ".##............##..."],
    tail: [[2, 5], [1, 4], [1, 3], [0, 2]],
    drop: 0,
  },
  {
    legs: ["....###....###......", ".....##....##......."],
    tail: [[2, 5], [1, 5], [0, 4], [0, 3]],
    drop: 1,
  },
  {
    legs: ["....####..####......", "......##.##........."],
    tail: [[2, 6], [1, 6], [0, 5], [0, 4]],
    drop: 2,
  },
  {
    legs: ["....###....###......", ".....##....##......."],
    tail: [[2, 5], [1, 5], [0, 4], [0, 3]],
    drop: 1,
  },
];
export const RUN_FRAMES = RUN.length;

// 움직임 줄이기를 켠 휴대폰에서는 네 발로 선 그림 하나만 보여 준다.
const REST_LEGS = ["...##.##...##.##....", "...##.##...##.##...."];
const REST_TAIL: Dot[] = [[2, 5], [1, 4], [1, 3], [1, 2]];
const REST_DROP = 2;

const dot = ([x, y]: Dot) => `M${x} ${y}h1v1h-1z`;

function dots(rows: string[], mark: string) {
  return rows
    .flatMap((row, y) =>
      [...row].map((cell, x) => (cell === mark ? dot([x, y]) : "")),
    )
    .join("");
}

const EYES = dots(BODY, "L");
const shape = (legs: string[]) => dots([...BODY, ...legs], "#") + EYES;

// 어디서든 보이게 흰 테두리를 두른 검은 점들
function Ink({ d }: { d: string }) {
  return (
    <path
      d={d}
      className="fill-foreground stroke-white"
      strokeWidth="1.4"
      paintOrder="stroke"
    />
  );
}

// 그림을 모두 그려 두고, 부르는 쪽에서 [data-pose] 하나만 보이게 한다.
export function Cat() {
  return (
    <svg
      viewBox="0 0 20 13"
      className="size-full overflow-visible"
      shapeRendering="crispEdges"
    >
      <g data-pose="rest" transform={`translate(0 ${REST_DROP})`}>
        <Ink d={shape(REST_LEGS) + REST_TAIL.map(dot).join("")} />
        <path d={EYES} className="fill-primary" />
      </g>
      {RUN.map(({ legs, tail, drop }, i) => (
        <g key={i} data-pose={`run${i}`} transform={`translate(0 ${drop})`}>
          <Ink d={shape(legs) + tail.map(dot).join("")} />
          <path d={EYES} className="cat-eyes fill-primary" />
        </g>
      ))}
    </svg>
  );
}
