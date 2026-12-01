import {
  Button,
  Callout,
  Card,
  CardBody,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Link,
  ReportSection,
  ReportShell,
  Row,
  Stack,
  Table,
  Tag,
  Text,
  useCanvasState,
  useHostTheme,
} from "qoder/canvas";

type Point = [number, number];

type Stage = {
  frame: number;
  date: string;
  short: string;
  title: string;
  area: string;
  detail: string;
};

let playbackTimer: any = null;

const WIDTH = 1000;
const HEIGHT = 500;
const CUT = 30;
const LAND_PATH = "__LAND_PATH__";
const SOURCE: Point = [141.03, 37.42];

const STAGES: Stage[] = [
  {
    frame: 0,
    date: "2023.08 · 第0天",
    short: "排海起点",
    title: "处理水从福岛近场进入海洋",
    area: "福岛第一核电站东侧海域",
    detail: "排放口附近是监测最充分、空间变化最剧烈的区域；动画中的点表示相对示踪强度，不表示辐射剂量。",
  },
  {
    frame: 8,
    date: "2023.10 · 第60天",
    short: "约2个月",
    title: "近场羽流随沿岸流与涡旋扩展",
    area: "福岛—茨城近海",
    detail: "潮汐、风生混合和中小尺度涡旋使近场羽流快速稀释；这一阶段不能用一条平均流线代表。",
  },
  {
    frame: 16,
    date: "2023.12 · 第120天",
    short: "约4个月",
    title: "羽流进入西北太平洋并开始斑块化",
    area: "日本东部沿岸与西北太平洋",
    detail: "刘毅等（2022）的宏观模拟在这一阶段显示羽流沿日本东侧向外海扩展，黑潮与亲潮水系共同影响输运。",
  },
  {
    frame: 22,
    date: "2024.04 · 第240天",
    short: "约8个月",
    title: "该模型情景出现中国沿岸到达信号",
    area: "中国东南沿岸与东海方向",
    detail: "这是论文宏观模拟的情景结果，不等于现场已测得同样浓度，也不代表达到任何安全或健康阈值。",
  },
  {
    frame: 30,
    date: "2024.08 · 第360天",
    short: "约1年",
    title: "高示踪区域沿约35°N向东延伸",
    area: "北太平洋西部与中部",
    detail: "论文模拟显示输运中心沿北太平洋流向东移动；实际浓度受源项、涡旋、季节和垂向混合影响。",
  },
  {
    frame: 50,
    date: "2026.12 · 第1200天",
    short: "约3.3年",
    title: "该模型情景到达北美西岸",
    area: "北美西岸与北太平洋东部",
    detail: "论文宏观与微观模拟均给出跨太平洋路径；不同模式、排放方案和气象强迫会改变到达时间与强度。",
  },
  {
    frame: 72,
    date: "2030.04 · 第2400天",
    short: "约6.6年",
    title: "出现向南太平洋与印度洋方向的支路",
    area: "美洲沿岸、南太平洋与澳大利亚北部",
    detail: "论文宏观模拟显示物质沿美洲海岸向南输运，并经澳大利亚北部向印度洋方向扩展；这不是均匀全球污染。",
  },
  {
    frame: 100,
    date: "2033.05 · 第3600天",
    short: "约10年",
    title: "北太平洋大范围输运格局形成",
    area: "北太平洋及邻近低纬海域",
    detail: "论文公开图件到第3600天；实际排放计划持续更久，长期源项、生态响应和多模式不确定性仍需持续更新。",
  },
];

const CURRENTS = [
  {
    name: "黑潮",
    points: [[122, 25], [128, 29], [135, 33], [141, 36], [150, 37], [160, 38], [172, 39]],
  },
  {
    name: "亲潮",
    points: [[155, 49], [151, 46], [147, 43], [144, 40], [149, 37], [160, 35], [176, 35]],
  },
  {
    name: "北太平洋流",
    points: [[172, 39], [188, 40], [205, 40.5], [222, 40], [240, 38.5]],
  },
  {
    name: "加利福尼亚流",
    points: [[246, 41], [242, 35], [234, 29], [224, 23], [214, 19]],
  },
  {
    name: "北赤道流",
    points: [[252, 18], [232, 17], [212, 16], [192, 15], [172, 14], [152, 13]],
  },
  {
    name: "南赤道流",
    points: [[170, -4], [195, -5], [220, -6], [245, -7]],
  },
];

const WIND_PATHS = [
  [[155, 48], [180, 49], [205, 48], [232, 47]],
  [[162, 44], [188, 45], [214, 44], [240, 43]],
  [[180, 18], [205, 17], [230, 18], [252, 20]],
  [[192, 12], [216, 11], [240, 12], [260, 14]],
];

const BRANCHES = [
  {
    name: "中国沿岸支路",
    points: [[141.03, 37.42], [137, 34], [130, 28], [124, 22], [120, 16], [112, 12]],
    delay: 0,
    duration: 24,
    count: 10,
    spread: 7,
  },
  {
    name: "北美西岸支路",
    points: [[141.03, 37.42], [145, 36], [155, 35], [175, 35], [190, 33], [210, 38], [230, 42], [235, 45]],
    delay: 8,
    duration: 50,
    count: 18,
    spread: 18,
  },
  {
    name: "墨西哥支路",
    points: [[141.03, 37.42], [150, 34], [170, 30], [185, 24], [205, 25], [225, 29], [245, 28], [255, 20]],
    delay: 16,
    duration: 72,
    count: 14,
    spread: 16,
  },
  {
    name: "亲潮支路",
    points: [[141.03, 37.42], [142, 40], [147, 43], [156, 45], [172, 46], [190, 45], [210, 43]],
    delay: 4,
    duration: 42,
    count: 10,
    spread: 14,
  },
  {
    name: "涡旋支路",
    points: [[164, 38], [174, 34], [186, 32], [197, 35], [204, 39]],
    delay: 24,
    duration: 50,
    count: 10,
    spread: 14,
  },
  {
    name: "赤道印度洋支路",
    points: [[245, 28], [235, 15], [220, 5], [195, 0], [165, -5], [135, 0], [105, 5]],
    delay: 62,
    duration: 38,
    count: 12,
    spread: 24,
  },
];

const PLUME_BLOB_PATH = "M-1,0 C-0.92,-0.38 -0.55,-0.62 -0.12,-0.55 C0.18,-0.72 0.62,-0.42 0.78,-0.12 C1,0.12 0.72,0.52 0.32,0.48 C0.02,0.68 -0.42,0.58 -0.62,0.34 C-0.92,0.28 -1.08,0.08 -1,0 Z";

const PLUME_CELLS = [
  { frame: 2, lon: 141.4, lat: 37.7, rx: 12, ry: 6 },
  { frame: 9, lon: 144.5, lat: 38.2, rx: 30, ry: 10 },
  { frame: 18, lon: 153, lat: 37.2, rx: 48, ry: 14 },
  { frame: 26, lon: 172, lat: 36, rx: 68, ry: 18 },
  { frame: 38, lon: 194, lat: 35, rx: 88, ry: 22 },
  { frame: 52, lon: 224, lat: 39, rx: 108, ry: 26 },
  { frame: 66, lon: 244, lat: 31, rx: 88, ry: 34 },
  { frame: 80, lon: 255, lat: 20, rx: 68, ry: 24 },
  { frame: 92, lon: 190, lat: 0, rx: 118, ry: 24 },
];

const SOURCES = [
  {
    title: "刘毅等，2022：福岛处理水排放的宏观与微观模拟",
    href: "https://doi.org/10.1093/nsr/nwab209",
    note: "National Science Review；本动画时间节点与主要支路参考其公开图件",
  },
  {
    title: "清华大学深圳国际研究生院：研究图解与说明",
    href: "https://www.sigs.tsinghua.edu.cn/en/2021/1215/c1303a30977/page.htm",
    note: "第60、120、360、1200、2400、3600天宏观模拟与粒子轨迹",
  },
  {
    title: "Maderich等，2024：处理水排放模型批判性综述",
    href: "https://doi.org/10.1016/j.marpolbul.2023.115901",
    note: "模型协调、参数敏感性与剂量评估边界",
  },
  {
    title: "刘毅等，2026：福岛氚排放三维时空模拟",
    href: "https://doi.org/10.1016/j.ocemod.2025.102652",
    note: "Ocean Modelling；更新三维输运研究，摘要未用于本动画定量校准",
  },
  {
    title: "IAEA：福岛 ALPS 处理水排放",
    href: "https://www.iaea.org/topics/response/fukushima-daiichi-nuclear-accident/fukushima-daiichi-alps-treated-water-discharge",
    note: "排放进程、处理工艺与独立监测框架",
  },
  {
    title: "IAEA：第25批处理水氚浓度远低于日本运营限值",
    href: "https://www.iaea.org/newscenter/pressreleases/tritium-level-far-below-japans-operational-limit-in-25th-batch-of-alps-treated-water-iaea-confirms",
    note: "2026-10-27；累计约188,000立方米，限值1,500 Bq/L",
  },
  {
    title: "日本环境省：ALPS处理水海洋监测",
    href: "https://policies.env.go.jp/water/shorisui-monitoring/en/",
    note: "氚与其他放射性核素的海水、沉积物和生物监测数据",
  },
  {
    title: "Aoyama等，2014：福岛放射性物质在太平洋的输运",
    href: "https://pubmed.ncbi.nlm.nih.gov/24492215/",
    note: "2011年事故源项与海洋输运综述，用于区分事件",
  },
  {
    title: "IMO：伦敦公约与伦敦议定书",
    href: "https://www.imo.org/en/OurWork/Environment/Pages/London-Convention-Protocol.aspx",
    note: "放射性废物海上倾倒的国际规则背景",
  },
  {
    title: "Natural Earth：1:110m 陆地底图",
    href: "https://www.naturalearthdata.com/",
    note: "公有领域海岸线几何",
  },
];

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function project(point: Point): Point {
  return [((point[0] - CUT) / 360) * WIDTH, ((90 - point[1]) / 180) * HEIGHT];
}

function insetProject(point: Point): Point {
  return [((point[0] - 120) / 75) * 312, ((55 - point[1]) / 35) * 146];
}

function pathFromPoints(points: number[][]) {
  return points
    .map((point, index) => {
      const [x, y] = project([point[0], point[1]]);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join("");
}

function pointOnPath(points: number[][], progress: number): Point {
  const projected = points.map((point) => project([point[0], point[1]]));
  const lengths = projected.slice(1).map((point, index) => {
    const previous = projected[index];
    return Math.hypot(point[0] - previous[0], point[1] - previous[1]);
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let target = total * clamp(progress);
  for (let index = 0; index < lengths.length; index += 1) {
    if (target <= lengths[index]) {
      const t = lengths[index] ? target / lengths[index] : 0;
      return [
        projected[index][0] + (projected[index + 1][0] - projected[index][0]) * t,
        projected[index][1] + (projected[index + 1][1] - projected[index][1]) * t,
      ];
    }
    target -= lengths[index];
  }
  return projected[projected.length - 1];
}

function activeStageIndex(frame: number) {
  let active = 0;
  STAGES.forEach((stage, index) => {
    if (frame >= stage.frame) active = index;
  });
  return active;
}

export default function FukushimaTransportCanvas() {
  const { tokens } = useHostTheme();
  const [frame, setFrame] = useCanvasState<number>("fukushima-transport-frame", 0);
  const [playing, setPlaying] = useCanvasState<boolean>("fukushima-transport-playing", false);
  const [showCurrents, setShowCurrents] = useCanvasState<boolean>("fukushima-transport-currents", true);
  const [showWind, setShowWind] = useCanvasState<boolean>("fukushima-transport-wind", true);
  const stageIndex = activeStageIndex(frame);
  const stage = STAGES[stageIndex];
  const sourcePoint = project(SOURCE);

  const stopPlayback = () => {
    if (playbackTimer) {
      clearTimeout(playbackTimer);
      playbackTimer = null;
    }
    setPlaying(false);
  };

  const playFrom = (start: number) => {
    if (playbackTimer) clearTimeout(playbackTimer);
    setPlaying(true);
    let cursor = start;
    const tick = () => {
      cursor += 1;
      setFrame(cursor);
      if (cursor >= 100) {
        playbackTimer = null;
        setPlaying(false);
        return;
      }
      playbackTimer = setTimeout(tick, 180);
    };
    playbackTimer = setTimeout(tick, 180);
  };

  const jumpTo = (next: number) => {
    stopPlayback();
    setFrame(next);
  };

  const mapLabels = [
    { frame: 17, point: [144, 41.2], text: "东日本沿岸" },
    { frame: 23, point: [121, 25], text: "中国沿岸（模型情景）" },
    { frame: 31, point: [177, 41], text: "北太平洋中部" },
    { frame: 49, point: [234, 47], text: "北美西岸" },
    { frame: 69, point: [246, 24], text: "南太平洋" },
    { frame: 87, point: [104, 7], text: "印度洋方向" },
  ];

  const visiblePlumes = PLUME_CELLS
    .map((cell, index) => {
      const [cx, cy] = project([cell.lon, cell.lat]);
      return {
        cell,
        index,
        cx,
        cy,
        opacity: smoothstep(cell.frame, cell.frame + 9, frame) * (0.9 - index * 0.035),
        rotation: index * 27,
      };
    })
    .filter((plume) => plume.opacity > 0.01);

  const insetOrigin = project([120, 55]);
  const insetSource = insetProject(SOURCE);
  const insetPlumes = visiblePlumes.filter((plume) => plume.cell.lon <= 195);

  return (
    <ReportShell width="wide" ariaLabel="福岛核处理水海洋输运动态图">
      <Stack gap="section">
        <Stack gap="component">
          <H1>福岛核处理水：从排放口到北太平洋的输运时间线</H1>
          <Text tone="secondary" size="body">
            刘毅等（2022）宏观—微观模拟情景 · 第0—3600天 · 太平洋中心世界地图 · 可播放、暂停和逐阶段查看
          </Text>
        </Stack>

        <Callout tone="warning" title="先澄清事件">
          <Stack gap={8}>
            <Text>
              日本自 2023 年 8 月 24 日起排放的是福岛第一核电站的 ALPS 处理水，不是未经处理的核废料。ALPS 用于去除多种放射性核素，但不能去除氚；排放前需稀释并持续监测。
            </Text>
            <Text>
              这与 2011 年事故泄漏、以及历史上多国依据当时规则进行的低放射性废物海上倾倒不是同一事件。本图聚焦 2023 年起的处理水排海。
            </Text>
          </Stack>
        </Callout>

        <Callout tone="info" title="监测快照（截至2026-10-27）">
          <Text>
            IAEA确认第25批处理水的氚浓度远低于日本1,500 Bq/L运营限值；自2023年8月起累计排放约188,000立方米。这是批次与近场监测结果，不能直接当作整个太平洋的浓度分布。
          </Text>
        </Callout>

        <ReportSection title="先区分三类不同事件" description="源项不同，扩散模型、监测数据和风险解释不能混用。" divided>
          <Table
            rowKey="event"
            density="default"
            columns={[
              { key: "event", title: "事件", role: "label" },
              { key: "sourceTerm", title: "入海源项", role: "description" },
              { key: "evidence", title: "证据与本图关系", role: "description" },
            ]}
            rows={[
              {
                event: "2011年福岛核事故",
                sourceTerm: "事故释放与受污染冷却水直接入海，包含铯-134/137等核素",
                evidence: "已有现场观测和北太平洋输运研究；不是2023年处理水批次源项",
              },
              {
                event: "2023年起ALPS处理水排海",
                sourceTerm: "储存水经ALPS处理、稀释后计划性排放；氚是主要难以去除的核素",
                evidence: "本动画聚焦这一事件；时间线采用已发表模拟情景",
              },
              {
                event: "历史低放射性废物海上倾倒",
                sourceTerm: "必须明确国家、年份、倾倒地点、包装与核素，不能默认等同于福岛",
                evidence: "相关国际规则后来禁止放射性废物海上倾倒；若要作图需另建源项时间线",
              },
            ]}
          />
        </ReportSection>

        <ReportSection
          title="动态扩散地图"
          description="依据刘毅等（2022）公开的宏观与微观模拟图件重新绘制：实线箭头为主要流通道，彩色点与羽流为定性示意，虚线风箭头表示风生混合。"
          meta="模型情景，不是实测浓度等值线；时间轴非线性"
          divided
        >
          <Card>
            <CardBody>
              <Stack gap={16}>
                <Row justify="space-between" align="center" wrap>
                  <Stack gap={4}>
                    <Text size="small" tone="secondary">当前时间</Text>
                    <H2>{stage.date} · {stage.title}</H2>
                  </Stack>
                  <Row gap={8} wrap>
                    <Button variant="secondary" size="sm" onClick={() => (playing ? stopPlayback() : playFrom(frame >= 100 ? 0 : frame))}>
                      {playing ? "暂停" : "播放"}
                    </Button>
                    <Button variant="tertiary" size="sm" onClick={() => playFrom(0)}>重播</Button>
                    <Button variant={showCurrents ? "secondary" : "tertiary"} size="sm" onClick={() => setShowCurrents(!showCurrents)}>
                      洋流{showCurrents ? "：开" : "：关"}
                    </Button>
                    <Button variant={showWind ? "secondary" : "tertiary"} size="sm" onClick={() => setShowWind(!showWind)}>
                      风场{showWind ? "：开" : "：关"}
                    </Button>
                  </Row>
                </Row>

                <div style={{ width: "100%", overflowX: "auto" }}>
                  <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    width="100%"
                    role="img"
                    aria-label={`福岛处理水输运动态地图，当前为${stage.date}，${stage.area}`}
                    style={{ display: "block", minWidth: 720, border: `1px solid ${tokens.stroke.tertiary}`, borderRadius: tokens.radius.md }}
                  >
                    <title>福岛核处理水在北太平洋中的相对输运情景</title>
                    <desc>
                      地图基于 Natural Earth 海岸线。粒子轨迹为已发表海洋输运模型空间格局的定性示意，不是实测浓度等值线或辐射剂量图。
                    </desc>
                    <defs>
                      <marker id="currentArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L6,3 z" fill={tokens.chart.blue} />
                      </marker>
                      <marker id="windArrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L6,3 z" fill={tokens.text.tertiary} />
                      </marker>
                      <clipPath id="mapClip">
                        <rect width={WIDTH} height={HEIGHT} rx={tokens.radius.sm} />
                      </clipPath>
                      <clipPath id="insetClip">
                        <rect width={312} height={146} rx={tokens.radius.xs} />
                      </clipPath>
                      <linearGradient id="legendHeat" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={tokens.chart.blue} stopOpacity={0.18} />
                        <stop offset="45%" stopColor={tokens.chart.cyan} stopOpacity={0.72} />
                        <stop offset="75%" stopColor={tokens.chart.goldenYellow} stopOpacity={0.9} />
                        <stop offset="100%" stopColor={tokens.chart.deepOrange} stopOpacity={0.96} />
                      </linearGradient>
                      <filter id="particleGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="2.1" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    <style>{`
                      @keyframes windFlow { to { stroke-dashoffset: -28; } }
                      .windFlow { animation: windFlow 2.8s linear infinite; }
                    `}</style>

                    <g clipPath="url(#mapClip)">
                      <rect width={WIDTH} height={HEIGHT} fill={tokens.bg.editor} />

                      <g stroke={tokens.stroke.tertiary} strokeWidth={0.7} opacity={0.7}>
                        {Array.from({ length: 13 }, (_, index) => 30 + index * 30).map((lon) => {
                          const [x] = project([lon, 0]);
                          return <line key={`lon-${lon}`} x1={x} y1={0} x2={x} y2={HEIGHT} />;
                        })}
                        {[-60, -30, 0, 30, 60].map((lat) => {
                          const [, y] = project([0, lat]);
                          return <line key={`lat-${lat}`} x1={0} y1={y} x2={WIDTH} y2={y} />;
                        })}
                      </g>

                      <path d={LAND_PATH} fill={tokens.fill.tertiary} stroke={tokens.stroke.tertiary} strokeWidth={0.8} />

                      <g fill={tokens.text.tertiary} fontSize={11} textAnchor="middle">
                        {[60, 120, 180, 240, 300].map((lon) => {
                          const [x] = project([lon, 0]);
                          const label = lon > 180 ? `${360 - lon}°W` : `${lon}°E`;
                          return <text key={`label-${lon}`} x={x} y={HEIGHT - 10}>{label}</text>;
                        })}
                      </g>
                      <g fill={tokens.text.tertiary} fontSize={11}>
                        {[60, 30, 0, -30].map((lat) => {
                          const [, y] = project([0, lat]);
                          return <text key={`lat-label-${lat}`} x={8} y={y - 5}>{lat === 0 ? "0°" : `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`}</text>;
                        })}
                      </g>

                      {showCurrents && (
                        <g fill="none" stroke={tokens.chart.blue} strokeWidth={2.1} strokeLinecap="round" opacity={0.88}>
                          {CURRENTS.map((current) => (
                            <path key={current.name} d={pathFromPoints(current.points)} markerEnd="url(#currentArrow)" />
                          ))}
                        </g>
                      )}

                      {showCurrents && (
                        <g fill={tokens.chart.blue} fontSize={12} fontWeight={600}>
                          <text x={project([136, 31.5])[0]} y={project([136, 31.5])[1]}>黑潮</text>
                          <text x={project([146, 46])[0]} y={project([146, 46])[1]}>亲潮</text>
                          <text x={project([196, 43])[0]} y={project([196, 43])[1]}>北太平洋流</text>
                          <text x={project([226, 26])[0]} y={project([226, 26])[1]}>加利福尼亚流</text>
                          <text x={project([184, 12.5])[0]} y={project([184, 12.5])[1]}>北赤道流</text>
                          <text x={project([214, -10])[0]} y={project([214, -10])[1]}>南赤道流</text>
                        </g>
                      )}

                      {showWind && (
                        <g fill="none" stroke={tokens.text.tertiary} strokeWidth={1.5} strokeDasharray="7 6" opacity={0.7}>
                          {WIND_PATHS.map((points, index) => (
                            <path key={`wind-${index}`} className="windFlow" d={pathFromPoints(points)} markerEnd="url(#windArrow)" />
                          ))}
                        </g>
                      )}

                      <g>
                        {visiblePlumes.map((plume) => (
                          <path
                            key={`plume-outer-${plume.index}`}
                            d={PLUME_BLOB_PATH}
                            transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 1.42} ${plume.cell.ry * 1.55})`}
                            fill={tokens.chart.cyan}
                            opacity={plume.opacity * 0.28}
                          />
                        ))}
                        {visiblePlumes.map((plume) => (
                          <path
                            key={`plume-mid-${plume.index}`}
                            d={PLUME_BLOB_PATH}
                            transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 1.02} ${plume.cell.ry * 1.12})`}
                            fill={tokens.chart.blue}
                            opacity={plume.opacity * 0.3}
                          />
                        ))}
                        {visiblePlumes.map((plume) => (
                          <path
                            key={`plume-inner-${plume.index}`}
                            d={PLUME_BLOB_PATH}
                            transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 0.78} ${plume.cell.ry * 0.9})`}
                            fill={tokens.chart.goldenYellow}
                            opacity={plume.opacity * 0.8}
                          />
                        ))}
                        {visiblePlumes.map((plume) => (
                          <path
                            key={`plume-core-${plume.index}`}
                            d={PLUME_BLOB_PATH}
                            transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 0.46} ${plume.cell.ry * 0.58})`}
                            fill={tokens.chart.deepOrange}
                            opacity={plume.opacity * 0.94}
                          />
                        ))}
                      </g>

                      {BRANCHES.map((branch, branchIndex) => {
                        const progress = clamp((frame - branch.delay) / branch.duration);
                        if (progress <= 0 || progress >= 1) return null;
                        const [x, y] = pointOnPath(branch.points, progress);
                        const opacity = (1 - smoothstep(0.82, 1, progress)) * 0.9;
                        const rx = 18 + progress * branch.spread * 1.8;
                        const ry = 8 + progress * branch.spread * 0.56;
                        const rotation = branchIndex * 31;
                        const transform = (scaleX: number, scaleY: number) =>
                          `translate(${x} ${y}) rotate(${rotation}) scale(${scaleX} ${scaleY})`;
                        return (
                          <g key={`head-${branch.name}`} opacity={opacity}>
                            <path d={PLUME_BLOB_PATH} transform={transform(rx, ry)} fill={tokens.chart.cyan} opacity={0.42} />
                            <path d={PLUME_BLOB_PATH} transform={transform(rx * 0.68, ry * 0.74)} fill={tokens.chart.goldenYellow} opacity={0.62} />
                            <path d={PLUME_BLOB_PATH} transform={transform(rx * 0.34, ry * 0.44)} fill={tokens.chart.deepOrange} opacity={0.76} />
                          </g>
                        );
                      })}

                      {frame > 58 && (
                        <ellipse
                          cx={project([198, 40])[0]}
                          cy={project([198, 40])[1]}
                          rx={250}
                          ry={72}
                          fill="none"
                          stroke={tokens.chart.goldenYellow}
                          strokeWidth={1.6}
                          strokeDasharray="8 7"
                          opacity={smoothstep(58, 82, frame) * 0.72}
                        />
                      )}
                      {frame > 74 && (
                        <ellipse
                          cx={project([172, 2])[0]}
                          cy={project([172, 2])[1]}
                          rx={235}
                          ry={58}
                          fill="none"
                          stroke={tokens.chart.goldenYellow}
                          strokeWidth={1.6}
                          strokeDasharray="8 7"
                          opacity={smoothstep(74, 94, frame) * 0.62}
                        />
                      )}

                      {BRANCHES.map((branch, branchIndex) => {
                        const progress = clamp((frame - branch.delay) / branch.duration);
                        return (
                          <path
                            key={`trail-${branch.name}`}
                            d={pathFromPoints(branch.points)}
                            fill="none"
                            stroke={tokens.chart.cyan}
                            strokeWidth={3.1}
                            strokeLinecap="round"
                            pathLength={100}
                            strokeDasharray={100}
                            strokeDashoffset={100 - progress * 100}
                            opacity={progress > 0 ? 0.58 : 0}
                          />
                        );
                      })}

                      <g filter="url(#particleGlow)">
                        {BRANCHES.flatMap((branch, branchIndex) =>
                          Array.from({ length: branch.count }, (_, particleIndex) => {
                            const offset = particleIndex * 0.75;
                            const local = clamp((frame - branch.delay - offset) / (branch.duration + offset * 0.4));
                            if (local <= 0 || local >= 1) return null;
                            const [baseX, baseY] = pointOnPath(branch.points, local);
                            const angle = particleIndex * 2.399963 + branchIndex;
                            const spread = branch.spread * (0.25 + local * 0.75);
                            const x = baseX + Math.cos(angle) * spread;
                            const y = baseY + Math.sin(angle) * spread * 0.48;
                            const opacity = (1 - smoothstep(0.86, 1, local)) * (0.66 + (particleIndex % 4) * 0.09);
                            const radius = 2.15 + (particleIndex % 3) * 0.7;
                            const color = particleIndex % 4 === 0 ? tokens.chart.goldenYellow : tokens.chart.cyan;
                            return (
                              <g key={`particle-${branch.name}-${particleIndex}`}>
                                <circle cx={x} cy={y} r={radius * 2.35} fill={color} opacity={opacity * 0.2} />
                                <circle cx={x} cy={y} r={radius} fill={color} opacity={opacity} />
                              </g>
                            );
                          })
                        )}
                      </g>

                      {mapLabels.map((label) => {
                        const [x, y] = project(label.point as Point);
                        const opacity = smoothstep(label.frame, label.frame + 8, frame) * 0.9;
                        return (
                          <text key={label.text} x={x} y={y} fill={tokens.text.secondary} fontSize={13} fontWeight={600} opacity={opacity}>
                            {label.text}
                          </text>
                        );
                      })}

                      <circle cx={sourcePoint[0]} cy={sourcePoint[1]} r={5} fill={tokens.status.danger} stroke={tokens.bg.editor} strokeWidth={2} />
                      <circle cx={sourcePoint[0]} cy={sourcePoint[1]} r={5} fill="none" stroke={tokens.status.danger} strokeWidth={1.5}>
                        <animate attributeName="r" from="5" to="15" dur="2.2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.65" to="0" dur="2.2s" repeatCount="indefinite" />
                      </circle>
                      <text x={sourcePoint[0] + 10} y={sourcePoint[1] - 8} fill={tokens.status.danger} fontSize={13} fontWeight={700}>
                        福岛排放口
                      </text>

                      <g transform="translate(18 318)">
                        <rect width={312} height={178} rx={tokens.radius.sm} fill={tokens.bg.elevated} stroke={tokens.stroke.tertiary} opacity={0.98} />
                        <text x={12} y={20} fill={tokens.text.primary} fontSize={12} fontWeight={700}>西北太平洋放大</text>
                        <g transform="translate(0 24)" clipPath="url(#insetClip)">
                          <g transform={`scale(1.5) translate(${-insetOrigin[0]} ${-insetOrigin[1]})`}>
                            <rect x={insetOrigin[0]} y={insetOrigin[1]} width={208.333} height={97.222} fill={tokens.bg.editor} />
                            <path d={LAND_PATH} fill={tokens.fill.tertiary} stroke={tokens.stroke.tertiary} strokeWidth={0.55} />
                            <g fill="none" stroke={tokens.chart.blue} strokeWidth={1.25} strokeLinecap="round" opacity={0.86}>
                              {CURRENTS.slice(0, 2).map((current) => (
                                <path key={`inset-current-${current.name}`} d={pathFromPoints(current.points)} markerEnd="url(#currentArrow)" />
                              ))}
                            </g>
                            {insetPlumes.map((plume) => (
                              <path
                                key={`inset-outer-${plume.index}`}
                                d={PLUME_BLOB_PATH}
                                transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 1.42} ${plume.cell.ry * 1.55})`}
                                fill={tokens.chart.cyan}
                                opacity={plume.opacity * 0.3}
                              />
                            ))}
                            {insetPlumes.map((plume) => (
                              <path
                                key={`inset-mid-${plume.index}`}
                                d={PLUME_BLOB_PATH}
                                transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 1.02} ${plume.cell.ry * 1.12})`}
                                fill={tokens.chart.blue}
                                opacity={plume.opacity * 0.32}
                              />
                            ))}
                            {insetPlumes.map((plume) => (
                              <path
                                key={`inset-inner-${plume.index}`}
                                d={PLUME_BLOB_PATH}
                                transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 0.78} ${plume.cell.ry * 0.9})`}
                                fill={tokens.chart.goldenYellow}
                                opacity={plume.opacity * 0.84}
                              />
                            ))}
                            {insetPlumes.map((plume) => (
                              <path
                                key={`inset-core-${plume.index}`}
                                d={PLUME_BLOB_PATH}
                                transform={`translate(${plume.cx} ${plume.cy}) rotate(${plume.rotation}) scale(${plume.cell.rx * 0.46} ${plume.cell.ry * 0.58})`}
                                fill={tokens.chart.deepOrange}
                                opacity={plume.opacity * 0.96}
                              />
                            ))}
                            {BRANCHES.map((branch) => {
                              const progress = clamp((frame - branch.delay) / branch.duration);
                              return (
                                <path
                                  key={`inset-trail-${branch.name}`}
                                  d={pathFromPoints(branch.points)}
                                  fill="none"
                                  stroke={tokens.chart.cyan}
                                  strokeWidth={1.8}
                                  strokeLinecap="round"
                                  pathLength={100}
                                  strokeDasharray={100}
                                  strokeDashoffset={100 - progress * 100}
                                  opacity={progress > 0 ? 0.62 : 0}
                                />
                              );
                            })}
                          </g>
                        </g>
                        <circle cx={insetSource[0]} cy={insetSource[1] + 24} r={3.6} fill={tokens.status.danger} stroke={tokens.bg.editor} strokeWidth={1.4} />
                        <text x={insetSource[0] + 7} y={insetSource[1] + 20} fill={tokens.status.danger} fontSize={10} fontWeight={700}>福岛</text>
                        <text x={insetProject([145, 32.5])[0]} y={insetProject([145, 32.5])[1] + 24} fill={tokens.chart.blue} fontSize={9}>黑潮</text>
                        <text x={insetProject([147, 46])[0]} y={insetProject([147, 46])[1] + 24} fill={tokens.chart.blue} fontSize={9}>亲潮</text>
                        <text x={12} y={170} fill={tokens.text.tertiary} fontSize={9}>同一模型情景 · 近场放大</text>
                      </g>

                      <g transform={`translate(${WIDTH - 246}, 18)`}>
                        <rect width={230} height={104} rx={tokens.radius.sm} fill={tokens.bg.elevated} stroke={tokens.stroke.tertiary} opacity={0.97} />
                        <text x={12} y={21} fill={tokens.text.primary} fontSize={12} fontWeight={700}>图例</text>
                        <line x1={12} y1={38} x2={42} y2={38} stroke={tokens.chart.blue} strokeWidth={2} markerEnd="url(#currentArrow)" />
                        <text x={52} y={42} fill={tokens.text.secondary} fontSize={11}>主要表层流通道</text>
                        <rect x={12} y={53} width={82} height={8} rx={4} fill="url(#legendHeat)" />
                        <text x={104} y={61} fill={tokens.text.secondary} fontSize={10}>相对强度（未校准）</text>
                        <line x1={12} y1={80} x2={42} y2={80} stroke={tokens.chart.goldenYellow} strokeWidth={1.5} strokeDasharray="5 4" />
                        <text x={52} y={84} fill={tokens.text.secondary} fontSize={11}>远期不确定性包络</text>
                        <text x={12} y={99} fill={tokens.text.tertiary} fontSize={9}>颜色层次不代表辐射剂量</text>
                      </g>

                      <g transform="translate(14, 18)">
                        <rect width={260} height={58} rx={tokens.radius.sm} fill={tokens.bg.elevated} stroke={tokens.stroke.tertiary} opacity={0.96} />
                        <text x={12} y={23} fill={tokens.text.primary} fontSize={13} fontWeight={700}>{stage.date}</text>
                        <text x={12} y={43} fill={tokens.text.secondary} fontSize={11}>{stage.area}</text>
                      </g>
                    </g>
                  </svg>
                </div>

                <input
                  aria-label="扩散时间轴"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={frame}
                  onChange={(event) => jumpTo(Number(event.target.value))}
                  style={{ width: "100%", accentColor: tokens.accent.control }}
                />

                <Row gap={8} wrap>
                  {STAGES.map((item, index) => (
                    <Tag
                      key={item.short}
                      active={index === stageIndex}
                      tone={index === stageIndex ? "info" : "neutral"}
                      onClick={() => jumpTo(item.frame)}
                    >
                      {item.date} · {item.short}
                    </Tag>
                  ))}
                </Row>

                <Grid columns={2} gap={16} minColumnWidth={280}>
                  <Stack gap={6}>
                    <H3>{stage.area}</H3>
                    <Text tone="secondary">{stage.detail}</Text>
                  </Stack>
                  <Stack gap={6}>
                    <H3>如何阅读这张图</H3>
                    <Text tone="secondary">
                      蓝—青—黄—橙的层次只表示相对示踪强弱，未按浓度或剂量校准；羽流边缘与粒子为定性渲染。整个时间线均为模型情景，现场监测用于校验而不是直接生成浓度等值线。
                    </Text>
                  </Stack>
                </Grid>
              </Stack>
            </CardBody>
          </Card>
        </ReportSection>

        <ReportSection title="洋流、风与气候分别起什么作用" divided>
          <Grid columns={3} gap={16} minColumnWidth={240}>
            <Stack gap={8}>
              <H3>洋流：主要搬运通道</H3>
              <Text tone="secondary">
                黑潮及黑潮延伸把物质向东输送；亲潮水系带来高纬冷水；北太平洋流与加利福尼亚流构成大尺度环流。实际输运还受涡旋和垂直水层影响。
              </Text>
            </Stack>
            <Stack gap={8}>
              <H3>风：混合与海气交换</H3>
              <Text tone="secondary">
                风不会像吹动漂浮物那样直接决定海水去向。它通过风生流、海浪、混合层深度和再悬浮改变稀释与垂向输运，图中风箭头因此单独表示。
              </Text>
            </Stack>
            <Stack gap={8}>
              <H3>气候：年际分歧</H3>
              <Text tone="secondary">
                ENSO、风暴路径、海温与层结变化会改变涡旋和混合。时间越远，不同模式与强迫情景之间差异越大，因此远期只展示区域范围而非精确浓度。
              </Text>
            </Stack>
          </Grid>
        </ReportSection>

        <ReportSection title="观测与模型边界" description="把“已经测到什么”和“模型可能怎样输运”分开，是判断这类地图是否可靠的关键。" divided>
          <Table
            rowKey="topic"
            density="default"
            columns={[
              { key: "topic", title: "范围", role: "label" },
              { key: "evidence", title: "证据类型", role: "label" },
              { key: "canSay", title: "可以说明什么", role: "description" },
              { key: "cannotSay", title: "不能据此断言什么", role: "description" },
            ]}
            rows={[
              {
                topic: "排放口近场与日本近海",
                evidence: "IAEA / 东京电力现场监测",
                canSay: "排放流量、氚浓度、部分其他核素与近场变化",
                cannotSay: "用单个监测点代表整个北太平洋",
              },
              {
                topic: "西北太平洋，数年内",
                evidence: "现场监测 + 海洋模式",
                canSay: "主要输运通道、稀释与斑块化趋势",
                cannotSay: "精确到某一天、某个网格的浓度",
              },
              {
                topic: "北太平洋盆地，数十年",
                evidence: "模式情景与不确定性集合",
                canSay: "大尺度环流、部分东输与次表层过程",
                cannotSay: "均匀全球污染、精确到达年份或健康风险",
              },
            ]}
          />
        </ReportSection>

        <ReportSection title="关键结论" divided>
          <Stack gap={10}>
            <Text weight="semibold">1. 刘毅等（2022）的宏观模拟给出约240天到中国沿岸、约1200天到北美西岸的情景节点；这是模型到达信号，不是实测浓度或安全阈值。</Text>
            <Text weight="semibold">2. 主要东输路径沿约35°N附近跨太平洋，同时存在向中国沿岸、墨西哥和南太平洋—印度洋方向的分支。</Text>
            <Text weight="semibold">3. 风与气候主要通过混合、层结和年际变化起作用，不能代替实测洋流场；ENSO与涡旋会改变远期分歧。</Text>
            <Text weight="semibold">4. 排放源项持续更久，第3600天之后仍需更新的多模式与生态评估；本图不能推出精确健康风险。</Text>
          </Stack>
        </ReportSection>

        <ReportSection title="来源与数据说明" divided>
          <Stack gap={12}>
            {SOURCES.map((source) => (
              <Stack key={source.href} gap={4}>
                <Link href={source.href}>{source.title}</Link>
                <Text size="small" tone="secondary">{source.note}</Text>
              </Stack>
            ))}
            <Divider />
            <Text size="small" tone="secondary">
              底图：Natural Earth 1:110m land，公有领域。动画：参考刘毅等（2022）公开宏观/微观图件重新绘制的定性空间格局；未使用原始逐粒子数据、实时气象场或新的拉格朗日反演。数据检索截止：2026-11-30。
            </Text>
          </Stack>
        </ReportSection>
      </Stack>
    </ReportShell>
  );
}
