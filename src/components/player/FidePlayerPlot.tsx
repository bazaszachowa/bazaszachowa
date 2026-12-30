import { Box, Paper, Typography } from "@mui/material";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useI18n } from "../../context/useI18n";
import { API } from "../../settings";

import FideTooltip from "./FideTooltip";

interface FideStep {
  blitz_games: null | number;
  blitz_rtng: null | number;
  country: string;
  date_2: string;
  id_number: null | number;
  name: string;
  period_games: null | number;
  rapid_games: null | number;
  rapid_rtng: null | number;
  rating: null | number;
}

const mainBoxStyles = {
  backgroundColor: "background.paper",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 2,
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  height: 450,
  minHeight: 450,
  p: 2,
  width: "100%",
};

const composedChartStyles = {
  bottom: 35,
  left: 5,
  right: 5,
  top: 10,
};
const axisStyle = { fill: "#64748b", fontSize: 11 };
const legendWrapperStyle = { fontSize: 12, paddingTop: 12 };
interface Properties {
  readonly fideid: string;
}

const FidePlayerPlot = ({ fideid }: Properties) => {
  const { t } = useI18n();
  const [history, setHistory] = useState<FideStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<null | string>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadHistory = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        const response = await axios.get<FideStep[]>(
          API.BASE_URL + API.fideHistory + fideid,
          {
            signal: controller.signal,
          },
        );

        setHistory(response.data);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error loading FIDE rating history:", error);
          setLoadError("Unable to load FIDE rating history.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadHistory();

    return () => controller.abort();
  }, [fideid]);

  const yDomain = useMemo(() => {
    const values = history.flatMap((step) =>
      [step.rating, step.rapid_rtng, step.blitz_rtng].filter(
        (value): value is number => value !== null && Number.isFinite(value),
      ),
    );

    if (values.length === 0) {
      return [0, 3000];
    }

    const min = Math.min(...values);
    const max = Math.max(...values);

    const range = Math.max(max - min, 100);
    const padding = range * 0.08;

    return [
      Math.max(0, Math.floor((min - padding) / 50) * 50),
      Math.ceil((max + padding) / 50) * 50,
    ];
  }, [history]);

  if (loading) {
    return <div>{t("player.loading_stats")}</div>;
  }

  if (loadError) {
    return <div className="error" />;
  }

  if (history.length === 0) {
    return null;
  }

  return (
    <Box component={Paper} elevation={2} sx={mainBoxStyles}>
      <Typography color="text.primary" variant="h6">
        {fideid}
      </Typography>
      <ResponsiveContainer>
        <ComposedChart data={history} margin={composedChartStyles}>
          <CartesianGrid
            horizontal
            stroke="#e2e8f0"
            strokeDasharray="3 3"
            vertical
          />

          <XAxis
            axisLine={false}
            dataKey="date_2"
            minTickGap={35}
            tick={axisStyle}
            tickLine={false}
          />

          <YAxis
            axisLine={false}
            domain={yDomain}
            tick={axisStyle}
            tickCount={6}
            tickLine={false}
            width={45}
          />

          <Tooltip content={<FideTooltip />} />

          <Legend
            iconType="plainline"
            position="bottom"
            wrapperStyle={legendWrapperStyle}
          />

          <Line
            dataKey="rating"
            dot={false}
            name="Std"
            stroke="#2563eb"
            strokeWidth={2.5}
            type="monotone"
          />

          <Line
            dataKey="rapid_rtng"
            dot={false}
            name="Rapid"
            stroke="#16a34a"
            strokeWidth={2.5}
            type="monotone"
          />

          <Line
            dataKey="blitz_rtng"
            dot={false}
            name="Blitz"
            stroke="#dc2626"
            strokeWidth={2.5}
            type="monotone"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default FidePlayerPlot;
