import { Box } from "@mui/material";
import type { ReactNode } from "react";
import type { ValueType } from "recharts/types/component/DefaultTooltipContent";

const mainBoxStyles = {
  backgroundColor: "#ffffff",
  border: "1px solid #cbd5e1",
  borderRadius: 2,
  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
  minWidth: 140,
  p: 1.5,
};

const labelBoxStyles = {
  color: "#0f172a",
  fontSize: 13,
  fontWeight: 700,
  mb: 1,
};

const payloadBoxStyles = {
  alignItems: "center",
  display: "flex",
  gap: 2,
  justifyContent: "space-between",
  py: 0.3,
};

const valueBoxStyles = {
  color: "#0f172a",
  fontSize: 13,
  fontVariantNumeric: "tabular-nums",
  fontWeight: 700,
};

interface FideTooltipProperties {
  readonly active?: boolean;
  readonly label?: ReactNode;
  readonly payload?: {
    color?: string;
    dataKey?: number | string;
    name?: number | string;
    value?: ValueType;
  }[];
}

const FideTooltip = ({ active, label, payload }: FideTooltipProperties) => {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <Box sx={mainBoxStyles}>
      <Box sx={labelBoxStyles}>{label}</Box>

      {payload.map((entry) => (
        <Box key={entry.dataKey} sx={payloadBoxStyles}>
          <Box
            sx={
              {
                color: entry.color ?? "#334155",
                fontSize: 13,
                fontWeight: 600,
              } as const
            }
          >
            {entry.name}
          </Box>
          <Box sx={valueBoxStyles}>{entry.value ?? "-"}</Box>
        </Box>
      ))}
    </Box>
  );
};

export default FideTooltip;
