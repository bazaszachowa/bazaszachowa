import "../styles/PreparationPlayer.scss";
import {
  Box,
  CircularProgress,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import { debounce, noop } from "es-toolkit";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ChessEditor, { type GameData } from "../ChessEditor";
import ChessProcessor from "../ChessProcessor";
import GamesTable from "../components/GamesTable";
import PositionMoves, {
  type StatsItem,
} from "../components/player/PositionsMoves";
import TrendFunctionExplanation from "../components/TrendFunctionExplanation";
import { useI18n } from "../context/useI18n";
import { API, NOMENU_URLS } from "../settings";

const processor = new ChessProcessor();

const PreparationPlayer = ({
  color,
  player,
}: {
  readonly color: string;
  readonly player: string;
}) => {
  const { t } = useI18n();
  const [games, setGames] = useState<GameData[]>([]);
  const [tree, setTree] = useState<StatsItem[]>([]);
  const [fen, setFen] = useState<string | undefined>();
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const [doMove, setDoMove] = useState(() => noop);
  const [gamesFilter, setGamesFilter] = useState<number[]>([]);
  const [notationLayout, setNotationLayout] = useState(
    window.innerHeight > window.innerWidth ||
      Math.max(window.innerWidth, window.innerHeight) <= 768
      ? "bottom"
      : "right",
  );

  const [boardSize, setBoardSize] = useState(() =>
    Math.min(
      450,
      window.innerWidth * 0.9,
      window.innerHeight -
        10 *
          Number.parseFloat(
            getComputedStyle(document.documentElement).fontSize,
          ),
    ),
  );

  const [generatedTree, setGeneratedTree] = useState(0);

  const loadGames = useCallback(
    (currentPlayer: string, currentColor: string) => {
      setLoaded(false);
      void axios
        .get(
          `${API.BASE_URL}${API.games.filter}${encodeURIComponent(
            currentPlayer,
          )}/${currentColor}`,
        )
        .then((response: AxiosResponse<GameData[]>) => response.data)
        .then((data: GameData[]) => {
          processor.clear();

          processor.getTree(data);
          setGeneratedTree((previous) => previous + 1);

          const fens = processor.searchFEN(fen);

          setGames(data);
          setTree(fens.moves);
          setGamesFilter(fens.indexes);
        })
        .finally(() => {
          setLoaded(true);
        });
    },
    [fen],
  );

  useEffect(() => {
    if (loaded && games.length > 0 && !processor.isCompleted) {
      void processor.completeTree().then(() => {
        const fens = processor.searchFEN(fen);
        setTree(fens.moves);
        setGamesFilter(fens.indexes);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [games, loadGames]);

  useEffect(() => {
    loadGames(player, color);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player, color]);

  useEffect(() => {
    if (!fen || !loaded) {
      return;
    }

    const fetchedFens = processor.searchFEN(fen);
    setTree(fetchedFens.moves);
    setGamesFilter(fetchedFens.indexes);
  }, [fen, loaded]);

  useEffect(() => {
    const handleResize = () => {
      setBoardSize((previousSize) =>
        Math.min(
          Math.max(previousSize, 100),
          window.innerWidth * 0.9,
          window.innerHeight -
            10 *
              Number.parseFloat(
                getComputedStyle(document.documentElement).fontSize,
              ),
        ),
      );

      setNotationLayout(
        window.innerHeight > window.innerWidth ||
          Math.max(window.innerWidth, window.innerHeight) <= 768
          ? "bottom"
          : "right",
      );
    };

    const handleKeyPress = (event: KeyboardEvent) => {
      let id = "";
      if (event.ctrlKey) {
        switch (event.code) {
          case "ArrowDown": {
            id = "#first-link";
            break;
          }
          case "ArrowLeft": {
            id = "#previous-link";
            break;
          }
          case "ArrowRight": {
            id = "#next-link";
            break;
          }
          case "ArrowUp": {
            id = "#last-link";
            break;
          }
          default: {
            return;
          }
        }
      }
      const element: HTMLButtonElement | null = document.querySelector(id);
      element?.click();
    };

    const resizeListener = debounce(handleResize, 200);
    const keyListener = debounce(handleKeyPress, 200);

    window.addEventListener("resize", resizeListener);
    globalThis.addEventListener("keydown", keyListener);

    return () => {
      window.removeEventListener("resize", resizeListener);
      globalThis.removeEventListener("keydown", keyListener);
    };
  }, []);

  const handleZoomIn = useCallback(() => {
    setBoardSize((previousSize) =>
      Math.min(
        previousSize + 25,
        Math.min(window.innerWidth, window.innerHeight),
      ),
    );
  }, []);

  const handleZoomOut = useCallback(() => {
    setBoardSize((previousSize) => Math.max(previousSize - 25, 100));
  }, []);

  useEffect(() => {
    setActiveTab(0);
  }, [player, color]);

  return (
    <Box id="preparation">
      <Typography gutterBottom variant="h4">
        <Link to={NOMENU_URLS.profile + encodeURIComponent(player)}>
          {player}
        </Link>{" "}
        - {t("preparation.against")} {t(color)}
      </Typography>
      <Stack
        direction={notationLayout === "bottom" ? "column-reverse" : "row"}
        spacing={2}
      >
        <ChessEditor
          boardSize={boardSize}
          key={generatedTree}
          notationLayout={notationLayout}
          profileUrl={NOMENU_URLS.profile}
          setDoMove={setDoMove}
          setFen={setFen}
          showPlayers={false}
          zoomIn={handleZoomIn}
          zoomOut={handleZoomOut}
        />

        <Box
          sx={
            {
              alignItems: notationLayout === "bottom" ? "center" : "flex-start",
              display: "flex",
              flexDirection:
                notationLayout === "bottom" ? "column-reverse" : "column",
              justifyContent: "flex-start",
              maxHeight: boardSize,
              overflow: "auto",
            } as const
          }
        >
          {loaded ? (
            <>
              {games.length === 0 && (
                <h2 className="error"> {t("preparation.not_found")} </h2>
              )}
              {games.length > 0 && (
                <>
                  <Tabs
                    onChange={(_, value: number) => setActiveTab(value)}
                    sx={
                      {
                        flexShrink: 0,
                        width: "100%",
                      } as const
                    }
                    value={activeTab}
                    variant="fullWidth"
                  >
                    <Tab id="moves-tab" label={t("moves")} />
                    <Tab id="games-tab" label={t("games")} />
                  </Tabs>
                  <Box
                    aria-labelledby="moves-tab"
                    role="tabpanel"
                    sx={
                      {
                        display: activeTab === 0 ? "block" : "none",
                        maxHeight: boardSize,
                        overflow: "auto",
                        width: "100%",
                      } as const
                    }
                  >
                    <PositionMoves doMove={doMove} games={games} stats={tree} />
                  </Box>
                  <Box
                    aria-labelledby="games-tab"
                    role="tabpanel"
                    sx={
                      {
                        display: activeTab === 1 ? "block" : "none",
                        maxHeight: boardSize,
                        overflow: "auto",
                        width: "100%",
                      } as const
                    }
                  >
                    <GamesTable
                      games={games.filter((game) =>
                        gamesFilter.includes(game.id),
                      )}
                      noEmpty
                      simple
                    />
                  </Box>
                </>
              )}
            </>
          ) : (
            <Stack
              spacing={1}
              sx={
                {
                  alignItems: "center",
                  justifyContent: "center",
                  py: 4,
                } as const
              }
            >
              <CircularProgress />
              <Typography>{t("player.loading_stats")}</Typography>
            </Stack>
          )}
        </Box>
      </Stack>

      <TrendFunctionExplanation />
    </Box>
  );
};

export default PreparationPlayer;
