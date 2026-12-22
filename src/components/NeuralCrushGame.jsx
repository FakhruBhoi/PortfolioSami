import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Engine,
  Scene,
  ArcRotateCamera,
  Vector3,
  HemisphericLight,
  PointLight,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Color4,
  PointerEventTypes,
} from '@babylonjs/core';
import { RotateCcw, Trophy, AlertTriangle, Cpu, Layers, Download } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { MagneticFillLink } from './MagneticButton';

const GRID_SIZE = 6;
const TARGET_SCORE = 500;
const MAX_MOVES = 5;
const SPACING = 1.28;

// Palette: Lime, Pink, Orange, Cool Silver, Deep Berry
const GEM_TYPES = [
  { id: 0, name: 'Python', color: new Color3(0.72, 0.95, 0.15), emissive: new Color3(0.18, 0.28, 0.02) },
  { id: 1, name: 'LangChain', color: new Color3(0.96, 0.25, 0.56), emissive: new Color3(0.34, 0.04, 0.16) },
  { id: 2, name: 'FastAPI', color: new Color3(1.0, 0.48, 0.18), emissive: new Color3(0.38, 0.12, 0.02) },
  { id: 3, name: 'Neo4j', color: new Color3(0.92, 0.93, 0.96), emissive: new Color3(0.16, 0.18, 0.24) },
  { id: 4, name: 'React', color: new Color3(0.82, 0.36, 0.92), emissive: new Color3(0.24, 0.06, 0.32) },
];

function createRandomType(avoidA = -1, avoidB = -1) {
  const choices = [0, 1, 2, 3, 4].filter((t) => t !== avoidA && t !== avoidB);
  return choices[Math.floor(Math.random() * choices.length)];
}

// Generates a valid 6x6 board with no pre-existing matches, plus guaranteed strategic 4-match/cascade potential
function generateChallengeBoard() {
  const board = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const leftSame = c >= 2 && board[r][c - 1] === board[r][c - 2] ? board[r][c - 1] : -1;
      const upSame = r >= 2 && board[r - 1][c] === board[r - 2][c] ? board[r - 1][c] : -1;
      board[r][c] = createRandomType(leftSame, upSame);
    }
  }

  // Plant a 4-match opportunity in row 2 (swap (1,2) <-> (2,2)) so 5-move completion is genuinely achievable
  board[2][0] = 0;
  board[2][1] = 0;
  board[2][2] = 1;
  board[2][3] = 0;
  board[1][2] = 0;
  if (board[0][2] === 0) board[0][2] = 2;

  return board;
}

function findMatches(board) {
  const matched = new Set();

  for (let r = 0; r < GRID_SIZE; r++) {
    let run = 1;
    for (let c = 1; c < GRID_SIZE; c++) {
      if (board[r][c] !== -1 && board[r][c] === board[r][c - 1]) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = c - run; k < c; k++) matched.add(`${r},${k}`);
        }
        run = 1;
      }
    }
    if (run >= 3) {
      for (let k = GRID_SIZE - run; k < GRID_SIZE; k++) matched.add(`${r},${k}`);
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let run = 1;
    for (let r = 1; r < GRID_SIZE; r++) {
      if (board[r][c] !== -1 && board[r][c] === board[r - 1][c]) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = r - run; k < r; k++) matched.add(`${k},${c}`);
        }
        run = 1;
      }
    }
    if (run >= 3) {
      for (let k = GRID_SIZE - run; k < GRID_SIZE; k++) matched.add(`${k},${c}`);
    }
  }

  return Array.from(matched).map((key) => {
    const [r, c] = key.split(',').map(Number);
    return { r, c };
  });
}

function gridToWorld(r, c) {
  const offset = ((GRID_SIZE - 1) * SPACING) / 2;
  return new Vector3(c * SPACING - offset, offset - r * SPACING, 0);
}

export default function NeuralCrushGame() {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const meshesRef = useRef(Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null)));
  const boardRef = useRef(generateChallengeBoard());
  const selectedRef = useRef(null);
  const busyRef = useRef(false);
  const materialsRef = useRef([]);
  const scoreRef = useRef(0);

  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(MAX_MOVES);
  const [comboText, setComboText] = useState('Reach 500 pts in 5 moves');
  const [missionState, setMissionState] = useState('playing'); // playing | won | lost

  const createGemMesh = useCallback((scene, type, r, c, spawnAbove = false) => {
    let mesh;
    const name = `gem_${r}_${c}_${Math.random().toString(36).slice(2, 7)}`;
    if (type === 0) {
      mesh = MeshBuilder.CreateSphere(name, { diameter: 0.78, segments: 20 }, scene);
    } else if (type === 1) {
      mesh = MeshBuilder.CreatePolyhedron(name, { type: 1, size: 0.42 }, scene);
    } else if (type === 2) {
      mesh = MeshBuilder.CreateBox(name, { size: 0.66 }, scene);
    } else if (type === 3) {
      mesh = MeshBuilder.CreateCylinder(name, { diameter: 0.7, height: 0.74, tessellation: 6 }, scene);
    } else {
      mesh = MeshBuilder.CreateTorus(name, { diameter: 0.66, thickness: 0.23, tessellation: 22 }, scene);
    }
    mesh.material = materialsRef.current[type];
    const targetPos = gridToWorld(r, c);
    mesh.position = spawnAbove ? new Vector3(targetPos.x, targetPos.y + 3.2, 0) : targetPos.clone();
    mesh.scaling = spawnAbove ? new Vector3(0.4, 0.4, 0.4) : new Vector3(1, 1, 1);
    mesh.metadata = {
      r,
      c,
      type,
      targetPos,
      targetScale: 1,
    };
    return mesh;
  }, []);

  const initBoardMeshes = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (meshesRef.current[r][c]) {
          meshesRef.current[r][c].dispose();
          meshesRef.current[r][c] = null;
        }
        const type = boardRef.current[r][c];
        if (type !== -1) {
          meshesRef.current[r][c] = createGemMesh(scene, type, r, c, false);
        }
      }
    }
  }, [createGemMesh]);

  // Smoothly swap two meshes without disposing
  const swapMeshesSmooth = useCallback((r1, c1, r2, c2) => {
    const m1 = meshesRef.current[r1][c1];
    const m2 = meshesRef.current[r2][c2];
    meshesRef.current[r1][c1] = m2;
    meshesRef.current[r2][c2] = m1;

    if (m1) {
      m1.metadata.r = r2;
      m1.metadata.c = c2;
      m1.metadata.targetPos = gridToWorld(r2, c2);
    }
    if (m2) {
      m2.metadata.r = r1;
      m2.metadata.c = c1;
      m2.metadata.targetPos = gridToWorld(r1, c1);
    }
  }, []);

  const resolveBoard = useCallback(async () => {
    const scene = sceneRef.current;
    if (!scene) return;
    busyRef.current = true;
    let cascade = 1;

    while (true) {
      const matches = findMatches(boardRef.current);
      if (matches.length === 0) break;

      const basePts = matches.length >= 4 ? 200 : 100;
      const gained = basePts * cascade;
      setComboText(
        cascade > 1
          ? `Cascade x${cascade}! +${gained} pts`
          : matches.length >= 4
          ? `${matches.length}-Core Surge! +${gained} pts`
          : `3-Core Match (+${gained} pts)`
      );

      // Smoothly shrink matched meshes
      matches.forEach(({ r, c }) => {
        boardRef.current[r][c] = -1;
        const m = meshesRef.current[r][c];
        if (m) m.metadata.targetScale = 0.01;
      });

      await new Promise((res) => setTimeout(res, 240));

      matches.forEach(({ r, c }) => {
        if (meshesRef.current[r][c]) {
          meshesRef.current[r][c].dispose();
          meshesRef.current[r][c] = null;
        }
      });

      // Smooth gravity collapse: shift existing meshes down + spawn new ones above
      for (let c = 0; c < GRID_SIZE; c++) {
        let writeRow = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (boardRef.current[r][c] !== -1) {
            if (writeRow !== r) {
              boardRef.current[writeRow][c] = boardRef.current[r][c];
              boardRef.current[r][c] = -1;
              const fallingMesh = meshesRef.current[r][c];
              meshesRef.current[writeRow][c] = fallingMesh;
              meshesRef.current[r][c] = null;
              if (fallingMesh) {
                fallingMesh.metadata.r = writeRow;
                fallingMesh.metadata.targetPos = gridToWorld(writeRow, c);
              }
            }
            writeRow--;
          }
        }
        for (let r = writeRow; r >= 0; r--) {
          const newType = Math.floor(Math.random() * GEM_TYPES.length);
          boardRef.current[r][c] = newType;
          meshesRef.current[r][c] = createGemMesh(scene, newType, r, c, true);
        }
      }

      scoreRef.current += gained;
      setScore(scoreRef.current);

      if (scoreRef.current >= TARGET_SCORE) {
        setMissionState('won');
        setComboText('Mission Cleared — Dossier Unlocked!');
      }

      cascade++;
      await new Promise((res) => setTimeout(res, 320));
    }

    busyRef.current = false;
  }, [createGemMesh]);

  const resetGame = useCallback(() => {
    selectedRef.current = null;
    busyRef.current = false;
    scoreRef.current = 0;
    boardRef.current = generateChallengeBoard();
    initBoardMeshes();
    setScore(0);
    setMovesLeft(MAX_MOVES);
    setMissionState('playing');
    setComboText('Reach 500 pts in 5 moves');
  }, [initBoardMeshes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
    const scene = new Scene(engine);
    scene.clearColor = new Color4(0.035, 0.035, 0.05, 0.92);
    sceneRef.current = scene;

    const camera = new ArcRotateCamera(
      'gameCam',
      -Math.PI / 2,
      Math.PI / 2.15,
      10.6,
      Vector3.Zero(),
      scene
    );
    camera.lowerRadiusLimit = 10.6;
    camera.upperRadiusLimit = 10.6;

    const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0.5), scene);
    hemi.intensity = 0.85;

    const point = new PointLight('point', new Vector3(4, 5, 6), scene);
    point.intensity = 1.45;

    materialsRef.current = GEM_TYPES.map((g, idx) => {
      const mat = new StandardMaterial(`gemMat_${idx}`, scene);
      mat.diffuseColor = g.color;
      mat.emissiveColor = g.emissive;
      mat.specularColor = new Color3(1, 0.96, 0.98);
      mat.specularPower = 72;
      return mat;
    });

    const boardPlate = MeshBuilder.CreateBox(
      'boardPlate',
      { width: GRID_SIZE * SPACING + 0.6, height: GRID_SIZE * SPACING + 0.6, depth: 0.2 },
      scene
    );
    boardPlate.position.z = 0.65;
    const plateMat = new StandardMaterial('plateMat', scene);
    plateMat.diffuseColor = new Color3(0.06, 0.06, 0.09);
    plateMat.alpha = 0.65;
    boardPlate.material = plateMat;

    initBoardMeshes();

    scene.onPointerObservable.add(async (pointerInfo) => {
      if (pointerInfo.type !== PointerEventTypes.POINTERPICK) return;
      if (busyRef.current) return;

      const pick = pointerInfo.pickInfo;
      if (!pick?.hit || !pick.pickedMesh?.metadata) return;

      const { r, c } = pick.pickedMesh.metadata;
      const prev = selectedRef.current;

      if (!prev) {
        selectedRef.current = { r, c };
        pick.pickedMesh.metadata.targetScale = 1.24;
        return;
      }

      if (prev.r === r && prev.c === c) {
        pick.pickedMesh.metadata.targetScale = 1;
        selectedRef.current = null;
        return;
      }

      const isAdjacent = Math.abs(prev.r - r) + Math.abs(prev.c - c) === 1;
      const prevMesh = meshesRef.current[prev.r][prev.c];
      if (prevMesh) prevMesh.metadata.targetScale = 1;

      if (!isAdjacent) {
        selectedRef.current = { r, c };
        pick.pickedMesh.metadata.targetScale = 1.24;
        return;
      }

      selectedRef.current = null;
      busyRef.current = true;

      // Smooth swap
      const temp = boardRef.current[prev.r][prev.c];
      boardRef.current[prev.r][prev.c] = boardRef.current[r][c];
      boardRef.current[r][c] = temp;
      swapMeshesSmooth(prev.r, prev.c, r, c);

      await new Promise((res) => setTimeout(res, 220));

      const matches = findMatches(boardRef.current);
      if (matches.length === 0) {
        const revert = boardRef.current[prev.r][prev.c];
        boardRef.current[prev.r][prev.c] = boardRef.current[r][c];
        boardRef.current[r][c] = revert;
        swapMeshesSmooth(prev.r, prev.c, r, c);
        setComboText('No match — swap reverted');
        await new Promise((res) => setTimeout(res, 220));
        busyRef.current = false;
        return;
      }

      let remaining = 0;
      setMovesLeft((m) => {
        remaining = m - 1;
        return remaining;
      });

      await resolveBoard();

      if (remaining <= 0 && scoreRef.current < TARGET_SCORE) {
        setMissionState('lost');
        setComboText('Out of 5 moves — Mission Failed');
      }
    });

    // Smooth 60fps lerp loop for positions, scales, and idle rotation
    let t = 0;
    engine.runRenderLoop(() => {
      t += 0.018;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const m = meshesRef.current[r][c];
          if (m && m.metadata) {
            m.position = Vector3.Lerp(m.position, m.metadata.targetPos, 0.22);
            const s = m.metadata.targetScale;
            const targetScaleVec = new Vector3(s, s, s);
            m.scaling = Vector3.Lerp(m.scaling, targetScaleVec, 0.22);
            m.rotation.y = t + (r + c) * 0.25;
            m.rotation.x = Math.sin(t * 0.8 + r) * 0.22;
          }
        }
      }
      scene.render();
    });

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      scene.dispose();
      engine.dispose();
    };
  }, [initBoardMeshes, resolveBoard, swapMeshesSmooth]);

  return (
    <section id="game" className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
              3D Neural Core Crush
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl">
              5-Move Babylon.js Challenge: Score {TARGET_SCORE}+ points within {MAX_MOVES} moves using 4-core surges and cascade chains to unlock the candidate dossier.
            </p>
          </div>

          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-pill text-sm font-semibold text-[var(--text-primary)] hover:border-[#B8F227] cursor-pointer self-start lg:self-auto"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset 5-Move Run</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Babylon.js 3D Canvas */}
          <div className="lg:col-span-7 liquid-glass rounded-3xl p-4 sm:p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-2">
              <div className="flex items-center gap-5">
                <div className="font-mono-tech text-xs sm:text-sm">
                  <span className="text-[var(--text-muted)]">SCORE </span>
                  <span className="font-bold text-[#B8F227]">
                    {score} / {TARGET_SCORE}
                  </span>
                </div>
                <div className="font-mono-tech text-xs sm:text-sm">
                  <span className="text-[var(--text-muted)]">MOVES </span>
                  <span className="font-bold text-[#FF7A2F]">{movesLeft}</span>
                </div>
              </div>

              <span className="font-mono-tech text-xs text-[#F43F8E]">
                {comboText}
              </span>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-[#09090D] aspect-square max-h-[480px] w-full">
              <canvas
                ref={canvasRef}
                className="w-full h-full outline-none cursor-pointer touch-none"
              />

              {missionState === 'lost' && (
                <div className="absolute inset-0 bg-[#09090D]/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
                  <AlertTriangle className="w-10 h-10 text-[#FF7A2F] mb-3" />
                  <p className="font-display text-2xl font-bold text-white">
                    Mission Failed — Out of 5 Moves
                  </p>
                  <p className="mt-2 text-sm text-[#B4B6C4] max-w-md">
                    You scored {score} / {TARGET_SCORE}. Spot 4-core alignments and vertical cascades to clear the target in 5 moves.
                  </p>
                  <button
                    type="button"
                    onClick={resetGame}
                    className="mt-5 px-6 py-2.5 rounded-xl bg-[#F43F8E] hover:bg-[#FF7A2F] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Retry 5-Move Challenge
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Instructions OR Unlocked Positive Breakdown */}
          <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            {missionState === 'won' ? (
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#B8F227]/15 border border-[#B8F227]/40 font-mono-tech text-xs font-semibold text-[#B8F227] mb-4">
                  <Trophy className="w-4 h-4" />
                  <span>CLEARED IN {MAX_MOVES - movesLeft} MOVES — WELL PLAYED!</span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Candidate &amp; Engine Breakdown
                </h3>

                <div className="mt-5 space-y-4 text-sm text-[var(--text-secondary)]">
                  <div className="rounded-2xl liquid-glass-pill p-4">
                    <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-[#B8F227] mb-1.5">
                      <Cpu className="w-4 h-4" />
                      <span>Mohammed Abdul Sami — Profile Summary</span>
                    </div>
                    <p className="leading-relaxed">
                      Sharp problem-solver building multi-agent AI pipelines (LangChain, CrewAI), hybrid GraphRAG systems (Neo4j, Vector DB, FastAPI), and full-stack React + MLflow platforms. Interning at Cyber Tech NA Inc. while pursuing B.E. AI &amp; Data Science at MJCET (2023–2027).
                    </p>
                  </div>

                  <div className="rounded-2xl liquid-glass-pill p-4">
                    <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-[#F43F8E] mb-1.5">
                      <Layers className="w-4 h-4" />
                      <span>How This Babylon.js Game Works</span>
                    </div>
                    <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                      <li>36 interactive 3D meshes rendered via Babylon.js Engine, Scene, and ArcRotateCamera with smooth 60fps Vector3.Lerp interpolation.</li>
                      <li>Pointer raycast picking translates 2D clicks into grid metadata with orthogonal swap validation.</li>
                      <li>Run-length matrix detection awards bonus points for 4-core surges and recursive gravity cascades.</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6">
                  <MagneticFillLink
                    href={PORTFOLIO_DATA.identity.resumeUrl}
                    download="Mohammed_Abdul_Sami_Resume.pdf"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Resume</span>
                  </MagneticFillLink>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  5-Move Tactical Rules
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                  You have 5 moves to reach {TARGET_SCORE} points. A 3-core match awards 100 points, while a 4+ core match awards 200 points—chain cascades to hit {TARGET_SCORE} in time.
                </p>

                <div className="mt-6 space-y-2.5">
                  <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    3D Stack Cores
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {GEM_TYPES.map((gem) => (
                      <div
                        key={gem.name}
                        className="liquid-glass-pill rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-mono-tech text-[var(--text-primary)]"
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{
                            backgroundColor: `rgb(${Math.round(gem.color.r * 255)}, ${Math.round(
                              gem.color.g * 255
                            )}, ${Math.round(gem.color.b * 255)})`,
                          }}
                        />
                        <span>{gem.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl liquid-glass-pill p-4 text-xs sm:text-sm text-[var(--text-secondary)]">
                  Complete the {TARGET_SCORE}-point threshold within 5 moves to unlock the candidate dossier and Babylon.js architecture breakdown.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
